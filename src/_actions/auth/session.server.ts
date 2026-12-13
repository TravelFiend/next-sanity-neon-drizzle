'use server';

//  Functions in this file will cause edge runtime errors if used in proxy/api routes
import { cookies } from 'next/headers';
import { redis } from '@/redis/redis';
import { type UserSession, sessionSchema } from '@/_zodSchemas/oAuthZod';
import { db } from '@/_drizzle/db';
import { eq } from 'drizzle-orm';
import { getSessionUser } from './session.edge';
import { SelectUser, usersTable } from '@/_drizzle/schemas';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { NextResponse } from 'next/server';
import getSessionCookieOptions from '../../auth/oAuth/sessionCookieOptions';
import { getFullUser } from '@/_dal/getters/users';

const COOKIE_SESSION_KEY = 'session-id';
const SESSION_EXPIRATION = 60 * 60 * 24 * 7;

const createSession = async (user: UserSession) => {
  const sessionId = crypto.randomUUID();
  await redis.set(`session:${sessionId}`, sessionSchema.parse(user), {
    ex: SESSION_EXPIRATION
  });

  return sessionId;
};

export const createUserSession = async (user: UserSession) => {
  const sessionId = await createSession(user);
  (await cookies()).set(
    COOKIE_SESSION_KEY,
    sessionId,
    getSessionCookieOptions()
  );
};

export const createUserSessionAndRedirect = async (
  user: UserSession,
  redirectTo: string
) => {
  const sessionId = await createSession(user);
  const response = NextResponse.redirect(redirectTo);
  response.cookies.set(
    COOKIE_SESSION_KEY,
    sessionId,
    getSessionCookieOptions()
  );
  return response;
};

export type FullUser = Exclude<
  Pick<SelectUser, 'id' | 'role' | 'email' | 'firstName' | 'lastName'>,
  undefined | null
>;

export type User = Exclude<Pick<SelectUser, 'id' | 'role'>, undefined | null>;

function _getCurrentUser(options: {
  withFullUser: true;
  redirectIfNotFound: true;
}): Promise<FullUser>;
function _getCurrentUser(options: {
  withFullUser: true;
  redirectIfNotFound: false;
}): Promise<FullUser | null>;
function _getCurrentUser(options: {
  withFullUser: false;
  redirectIfNotFound: true;
}): Promise<User>;
function _getCurrentUser(options: {
  withFullUser: false;
  redirectIfNotFound: false;
}): Promise<User | null>;
async function _getCurrentUser({
  withFullUser = false,
  redirectIfNotFound = false
} = {}) {
  const user = await getSessionUser();

  if (!user) {
    if (redirectIfNotFound) return redirect('/login');
    return null;
  }

  if (withFullUser) {
    const fullUser = await getFullUser(user.id);
    if (!fullUser) throw new Error('User not found in database');
    return fullUser;
  }

  return user;
}

export const getCurrentUser = cache(_getCurrentUser);
