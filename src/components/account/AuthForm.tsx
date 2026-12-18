'use client';

import { type AuthMode, authAction } from '@/_actions/auth/authActions';
import { redirect, useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import SubmitButton from '../form/SubmitButton';
import InputWLabel from '../form/InputWLabel';
import TurnstileModal from '../form/TurnstileModal';
import Link from 'next/link';

type AuthFormProps = {
  mode: AuthMode;
};

const AuthForm = ({ mode }: AuthFormProps) => {
  const router = useRouter();
  const [authState, authActionFn, isPending] = useActionState(authAction, null);
  const [isTurnstileVerified, setIsTurnstileVerified] =
    useState<boolean>(false);

  useEffect(() => {
    if (authState?.success) {
      let timeout;

      // TODO: we have `isVerified being returned here.  Let's add  a reminder to unverified users to verify their account

      if (mode === 'signup') {
        timeout = setTimeout(() => router.push('/account'), 2000);
      } else {
        timeout = setTimeout(() => router.push('/'), 2000);
      }

      return () => clearTimeout(timeout);
    }
  }, [authState, mode, router]);

  const handleSwitch = () => {
    return mode === 'signup' ? redirect('/login') : redirect('/signup');
  };

  return (
    <>
      <form className="mx-6 flex min-w-85 flex-col gap-4" action={authActionFn}>
        <input type="hidden" name="mode" value={mode} />

        {mode === 'sendPwReset' && (
          <h2>Enter your email to receive a password reset email</h2>
        )}

        <InputWLabel
          forIdName="email"
          labelText="Email"
          inputType="email"
          placeholder="youremail@example.com"
          defaultValue={authState?.data?.email}
        />

        <ul className="h-5">
          {!authState?.success &&
            authState?.errors?.email?.map((err: string, idx: number) => (
              <li key={`email-${idx}`} className="text-sm text-error">
                {err}
              </li>
            ))}
        </ul>
        {/* TODO: make this form work for sendPwReset, and remove the `ResetPasswordForm`. */}
        {mode !== 'sendPwReset' && (
          <InputWLabel
            forIdName="password"
            labelText="Password"
            inputType="password"
            defaultValue={
              mode === 'signup'
                ? (authState?.data?.password ?? undefined)
                : undefined
            }
          />
        )}

        {/* TODO: use the new `FormErrors` component instead of hardcoding the ULs */}
        <ul className="h-5">
          {!authState?.success &&
            authState?.errors?.password?.map((err: string, idx: number) => (
              <li key={`password-${idx}`} className="text-sm text-error">
                {idx === 0 ? 'Password: ' : ''}
                {err}
              </li>
            ))}
        </ul>

        <ul className="h-14">
          {authState?.message ? (
            <li className="text-sm text-success">{authState.message}</li>
          ) : null}

          {/* General / login-wide errors */}
          {!authState?.success && authState?.errors
            ? Object.entries(authState.errors).map(([key, value]) => {
                return key !== 'email' && key !== 'password'
                  ? value.map((err, idx) => (
                      <li key={`${key}-${idx}`} className="text-sm text-error">
                        {err}
                      </li>
                    ))
                  : null;
              })
            : null}
        </ul>

        <SubmitButton
          buttonText={
            mode === 'sendPwReset'
              ? {
                  normal: 'Send Password Reset Email',
                  pending: 'Sending email...'
                }
              : undefined
          }
          isPending={isPending}
          disabled={!isTurnstileVerified || isPending}
        />

        {mode !== 'sendPwReset' && (
          <button
            type="button"
            className="cursor-pointer text-primary-light underline"
            onClick={handleSwitch}
          >
            {mode === 'signup'
              ? 'Already have an account? Click here to log in.'
              : "Don't have an account? Click here to sign up"}
          </button>
        )}

        {mode === 'login' && (
          <Link
            href="/forgot-password"
            className="cursor-pointer text-center text-primary-light underline"
          >
            Forgot your password?
          </Link>
        )}
      </form>

      <TurnstileModal setVerified={setIsTurnstileVerified} />
    </>
  );
};

export default AuthForm;
