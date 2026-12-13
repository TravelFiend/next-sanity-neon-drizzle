import { db } from '@/_drizzle/db';
import {
  type OAuthProvider,
  SelectUser,
  userOAuthAccountsTable
} from '@/_drizzle/schemas';
import { oAuthProvidersZodEnum } from '@/_zodSchemas/userZod';
import {
  getOAuthClient,
  InvalidStateError,
  InvalidUserError,
  MissingEmailError
} from '@/auth/oAuth/oAuthBase';
import { createUserSessionAndRedirect } from '@/_actions/auth/session.server';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { getDoesUserExist } from '@/_dal/getters/users';
import {
  setNewUser,
  setOAuthDetails,
  setUserOAuthDetails,
  updateUsersNames
} from '@/_dal/setters/users';
import { usersTable } from '@/_drizzle/schemas';

const GET = async (
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) => {
  const { provider: rawProvider } = await params;
  let provider;
  try {
    provider = oAuthProvidersZodEnum.parse(rawProvider);
  } catch (err) {
    console.error('Invalid provider param', rawProvider, err);
    return NextResponse.redirect(
      new URL('/login?oauthError=Invalid%20provider', request.url)
    );
  }

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');

  if (typeof code !== 'string' || typeof state !== 'string') {
    console.error('Missing code/state', { code, state });
    return NextResponse.redirect(
      new URL(
        `/login?oauthError=${encodeURIComponent('Failed to connect. Please try again')}`,
        request.url
      )
    );
  }

  const oAuthClient = getOAuthClient(provider);

  try {
    const oAuthUser = await oAuthClient.fetchUser(code, state);
    if (!oAuthUser) {
      return NextResponse.redirect(
        new URL(
          `/login?oauthError=${encodeURIComponent('Failed to connect. Please try again')}`,
          request.url
        )
      );
    }

    const user = await recordUserOAuthAccount(oAuthUser, provider);
    if (!user || !user.id) {
      console.error(
        'recordUserOAuthAccount failed or returned no user',
        `user_ID: ${user?.id}`
      );
      return NextResponse.redirect(
        new URL(
          `/login?oauthError=${encodeURIComponent('Failed to connect. Please try again')}`,
          request.url
        )
      );
    }

    const redirectUrl = new URL('/account', request.url).toString();
    return await createUserSessionAndRedirect(user, redirectUrl);
  } catch (err) {
    if (err instanceof InvalidStateError) {
      return NextResponse.redirect(
        new URL(
          `/login?oauthError=${encodeURIComponent('Invalid State. Please try again.')}`,
          request.url
        )
      );
    }
    if (err instanceof InvalidUserError) {
      return NextResponse.redirect(
        new URL(
          `/login?oauthError=${encodeURIComponent('Invalid User. Please try again.')}`,
          request.url
        )
      );
    }
    if (err instanceof MissingEmailError) {
      return NextResponse.redirect(
        new URL(
          `/login?oauthError=${encodeURIComponent('Email permission are required. Please try again.')}`,
          request.url
        )
      );
    }

    console.error('OAuth handler error:', err);

    return NextResponse.redirect(
      new URL(
        `/login?oauthError=${encodeURIComponent('Unexpected error. Please try again')}`,
        request.url
      )
    );
  }
};

const recordUserOAuthAccount = async (
  {
    id,
    email,
    username,
    firstName,
    lastName
  }: Pick<SelectUser, 'id' | 'email' | 'username' | 'firstName' | 'lastName'>,
  provider: OAuthProvider
) => {
  return await setUserOAuthDetails(
    {
      id,
      email,
      username,
      firstName,
      lastName
    },
    provider
  );
};

export { GET };
