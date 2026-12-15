'use client';

import { useEffect } from 'react';
import { loginVerifiedUser } from '@/_actions/auth/verifyActions';
import { UserSession } from '@/_zodSchemas/oAuthZod';

type VerifyRedirectProps = {
  userInfo: UserSession;
};

const VerifyRedirect = ({ userInfo }: VerifyRedirectProps) => {
  useEffect(() => {
    const finalizeLogin = async () => {
      await loginVerifiedUser(userInfo);
      // Full navigation ensures RootLayout/MainHeader re-renders with the new session
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/products');
    };

    finalizeLogin();
  }, [userInfo]);

  return (
    <p className="mt-4 text-sm text-gray-500">
      One moment while we log you in...
    </p>
  );
};

export default VerifyRedirect;
