'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  resendVerificationEmail,
  resendVerificationByVKey
} from '@/_actions/auth/verifyActions';
import { VerifyType } from '@/_drizzle/schemas';

type ResendVerificationProps = {
  email?: string;
  vKey?: string;
  verifyType: VerifyType;
  onResend?: () => Promise<unknown> | unknown;
  isResent?: boolean;
  onSuccess?: () => void;
  className?: string;
  buttonClassName?: string;
  promptText?: string;
  buttonText?: string;
};

const ResendVerification = ({
  email,
  vKey,
  verifyType,
  onResend,
  isResent: externalIsResent,
  onSuccess,
  className,
  buttonClassName = 'inline text-blue-500 underline',
  promptText = 'To resend a verification email,',
  buttonText = 'click here'
}: ResendVerificationProps) => {
  const [localIsResent, setLocalIsResent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isResent = externalIsResent ?? localIsResent;

  const handleResend = () => {
    setErrorMessage(null);
    startTransition(async () => {
      try {
        let result:
          | {
              success?: boolean;
              error?: string;
              errors?: Record<string, string[] | undefined> | string[];
            }
          | undefined;

        if (onResend) {
          result = (await onResend()) as typeof result;
        } else if (vKey) {
          result = await resendVerificationByVKey(vKey, verifyType);
        } else if (email) {
          result = await resendVerificationEmail(email, verifyType);
        }

        if (result && 'success' in result && !result.success) {
          let errText = 'Failed to resend verification email.';
          if (result.errors) {
            if (Array.isArray(result.errors)) {
              errText = result.errors[0] || errText;
            } else if (typeof result.errors === 'object') {
              const firstVal = Object.values(result.errors).find(
                entry => Array.isArray(entry) && entry.length > 0
              );
              if (firstVal && Array.isArray(firstVal)) {
                errText = firstVal[0];
              }
            }
          } else if (typeof result.error === 'string') {
            errText = result.error;
          }
          setErrorMessage(errText);
          return;
        }

        setLocalIsResent(true);
        onSuccess?.();
      } catch (err) {
        console.error('Error resending verification email:', err);
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
    });
  };

  if (isResent) {
    return (
      <div className={className ?? 'flex flex-col items-center'}>
        <p className="text-algae">Verification email resent!</p>
        <p className="text-algae italic">Please check your inbox</p>
      </div>
    );
  }

  return (
    <div className={className ?? 'flex flex-col items-center'}>
      <p className="text-sm text-red-500">
        {promptText ? `${promptText} ` : ''}
        <button
          className={`${buttonClassName} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50`}
          type="button"
          disabled={isPending}
          onClick={handleResend}
        >
          {isPending ? 'sending...' : buttonText}
        </button>
      </p>

      {errorMessage && (
        <div className="mt-2 text-center text-xs text-red-500">
          <p>{errorMessage}</p>
          <p className="mt-1">
            Need help? Try{' '}
            <Link href="/login" className="text-blue-500 underline">
              logging in
            </Link>{' '}
            or registering again.
          </p>
        </div>
      )}
    </div>
  );
};

export default ResendVerification;
