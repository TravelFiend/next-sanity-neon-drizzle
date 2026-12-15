import { verifyUserAction } from '@/_actions/auth/verifyActions';
import Link from 'next/link';
import VerifyRedirect from '../../../../../components/form/VerifyRedirect';
import FormErrors from '@/components/form/FormErrors';
import ResendVerification from '@/components/auth/ResendVerification';
import { UserSession } from '@/_zodSchemas/oAuthZod';

export default async function VerifyAccountPage({
  params
}: {
  params: Promise<{ vKey: string }>;
}) {
  const { vKey } = await params;

  let userInfo;
  let message;
  let errors;

  if (vKey) {
    const verifyResponse = await verifyUserAction(vKey);
    if (verifyResponse.success) {
      userInfo = verifyResponse.data;
      message = verifyResponse.message;
    } else {
      errors = verifyResponse.errors;
    }
  }

  return (
    <div className="flex items-center justify-center">
      <div className="flex h-1/2 max-h-140 w-11/12 flex-col items-center justify-center gap-10 overflow-hidden rounded-xl border border-gray-500 bg-gray-100 sm:h-2/3 sm:max-h-full sm:w-5/6 lg:w-7/12">
        <h2
          className={`text-center font-sans text-5xl ${
            userInfo ? 'text-algae' : 'text-error'
          }`}
        >
          {userInfo ? 'Email Verified' : 'Verification Failed'}
        </h2>

        {userInfo && userInfo.id && userInfo.role && (
          <div className="px-10 text-center text-lg">
            <p>{message}</p>
            {userInfo && <VerifyRedirect userInfo={userInfo as UserSession} />}
          </div>
        )}

        {errors && (
          <>
            <FormErrors
              errors={errors}
              errorClassName="text-center text-slate-900"
            />

            <div className="mt-4">
              {errors?.message &&
              errors.message[0] ===
                'The verification link is invalid or has expired.' ? (
                <ResendVerification vKey={vKey} verifyType="new_customer" />
              ) : (
                <div className="flex flex-col items-center">
                  <p className="text-sm text-gray-600">
                    Something went wrong verifying your email. Please try
                    clicking the link in your email again or refreshing this
                    page.
                  </p>
                  <div className="text-xs text-gray-500">
                    If that doesn&apos;t work, you can{' '}
                    <ResendVerification
                      vKey={vKey}
                      verifyType="new_customer"
                      promptText=""
                      buttonText="request a new verification email"
                      className="inline"
                    />
                  </div>
                  <Link href="/login" className="">
                    Go to Login
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
