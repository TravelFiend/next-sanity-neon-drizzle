'use server';

import 'server-only';
import SignupEmail from '../../../emails/SignupEmail';
import { sendEmail } from '@/lib/utils/sendEmail';
import { getEmailDataFromEmailAddress } from '@/_dal/getters/emailDataGetter';
import { verifyVKeyUser } from '@/_dal/setters/verifySetters';
import { getUserByVKey } from '@/_dal/getters/verifyGetters';
import type { UserSession } from '@/_zodSchemas/oAuthZod';
import type { ActionState } from '@/types/actions';
import type { VerifyType } from '@/_drizzle/schemas';
import type { ResendVerifyEmail } from '@/_zodSchemas/userZod';

const verifyUserAction = async (
  vKey: string
): Promise<ActionState<UserSession>> => {
  try {
    const userInfo = await verifyVKeyUser(vKey, 'new_customer');

    if (!userInfo) {
      return {
        success: false,
        errors: {
          message: ['The verification link is invalid or has expired.']
        }
      };
    }

    if (userInfo.success && 'id' in userInfo) {
      return {
        success: true,
        message: 'Verified - Logging you in...',
        data: { id: userInfo.id, role: userInfo.role }
      };
    }

    return {
      success: false,
      errors: {
        verifUnsuccessful: ['Verification Unsuccessful']
      }
    };
  } catch (err) {
    if (err instanceof Error) {
      return {
        success: false,
        errors: {
          message: ['An error occurred during verification. Please try again.']
        }
      };
    }
    throw err;
  }
};

const resendVerificationEmail = async (
  email: string,
  type: VerifyType
): Promise<ActionState<ResendVerifyEmail>> => {
  try {
    const requiredData = await getEmailDataFromEmailAddress(email, type);

    if (!requiredData) {
      return {
        success: false,
        errors: {
          message: ['No user found with the entered email address.']
        }
      };
    }

    const { firstName, username, newVKey } = requiredData;

    if (!newVKey) {
      throw new Error('Missing data to send verification email');
    }

    const displayName = username ?? firstName ?? email;

    await sendEmail({
      subject: 'MJM LLC - Verify your email',
      recipients: [email],
      template: SignupEmail,
      templateData: {
        displayName,
        vKey: newVKey
      }
    });

    return {
      success: true,
      message: 'Verification email successfully resent'
    };
  } catch (err) {
    console.error(`Action Error: ${err}`);
    return {
      success: false,
      errors: {
        message: [
          'There was a problem resending the verification email. Please try again.'
        ]
      }
    };
  }
};

const resendVerificationByVKey = async (vKey: string, type: VerifyType) => {
  try {
    const userRecord = await getUserByVKey(vKey, type);

    if (!userRecord?.email) {
      return {
        success: false,
        errors: {
          message: ['No user found for this verification key.']
        }
      };
    }

    return await resendVerificationEmail(userRecord.email, type);
  } catch (err) {
    console.error(`Action Error: ${err}`);
    return {
      success: false,
      errors: {
        generic: [
          'There was a problem resending the verification email. Please try again.'
        ]
      }
    };
  }
};

export { verifyUserAction, resendVerificationEmail, resendVerificationByVKey };
