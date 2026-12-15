'use client';

import { oAuthLogin } from '@/_actions/auth/authActions';
import Button from '@/components/common/Button';

const OAuthButtons = () => {
  return (
    <>
      <Button
        ariaLabel="Sign up with your Discord account"
        onClick={async () => await oAuthLogin('discord')}
        className="w-full"
      >
        Discord
      </Button>
      <Button
        ariaLabel="Sign up with your Google account"
        onClick={async () => await oAuthLogin('github')}
        className="w-full"
      >
        Github
      </Button>
      <Button
        ariaLabel="Sign up with your Google account"
        onClick={async () => await oAuthLogin('google')}
        className="w-full"
      >
        Google
      </Button>
      <Button
        ariaLabel="Sign up with your Facebook account"
        onClick={async () => await oAuthLogin('facebook')}
        className="w-full"
      >
        Facebook
      </Button>
    </>
  );
};

export default OAuthButtons;
