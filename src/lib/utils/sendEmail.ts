import { createElement, type FunctionComponent } from 'react';
import { Resend } from 'resend';
import { getBaseUrl } from './getBaseUrl';

type SendEmail<T> = {
  subject: string;
  recipients: string[];
  template: FunctionComponent<T>;
  templateData: T;
};

const sendEmail = async <T extends Record<string, unknown>>({
  subject,
  recipients,
  template,
  templateData
}: SendEmail<T>) => {
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const baseUrl =
      typeof (templateData as { baseUrl?: unknown }).baseUrl === 'string' &&
      (templateData as { baseUrl?: string }).baseUrl
        ? (templateData as { baseUrl?: string }).baseUrl
        : await getBaseUrl();

    const mergedData = {
      baseUrl,
      ...templateData
    };

    const { data, error } = await resend.emails.send({
      from: 'MJM LLC <onboarding@resend.dev>',
      to: recipients,
      subject,
      react: createElement(template, mergedData as unknown as T)
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    return {
      success: false,
      errors: [
        `There was an error sending the email verification email. Please try again: ${err}`
      ]
    };
  }
};

export { sendEmail, type SendEmail };
