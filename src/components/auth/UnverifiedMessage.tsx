'use client';

import { useState, useTransition } from 'react';
import { resendVerificationEmail } from '@/_actions/auth/verifyActions';
import type { VerifyType } from '@/_drizzle/schemas';

type UnverifiedMessageProps = {
  email: string;
  type: VerifyType;
};
const UnverifiedMessage = ({ email, type }: UnverifiedMessageProps) => {
  const [isPending, startTransition] = useTransition();
  const [successMessage, setSuccessMessage] = useState<string | undefined>(
    undefined
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleVerifyResend = () => {
    startTransition(async () => {
      const resendResult = await resendVerificationEmail(email, type);

      resendResult.success
        ? setSuccessMessage(resendResult.message)
        : setErrorMessage(resendResult.errors.message[0]);
    });
  };

  return (
    <>
      {successMessage && <p>{successMessage}</p>}
      {errorMessage && <p>{errorMessage}</p>}

      {!successMessage && !errorMessage && (
        <p className="text-tertiary">
          Your account is not verified. Please check your inbox for a
          verification email, or{' '}
          <button
            type="button"
            onClick={handleVerifyResend}
            disabled={isPending}
            className="cursor-pointer text-accent-light"
          >
            CLICK HERE
          </button>
          to get a new verification sent to your inbox
        </p>
      )}
    </>
  );
};

export default UnverifiedMessage;
