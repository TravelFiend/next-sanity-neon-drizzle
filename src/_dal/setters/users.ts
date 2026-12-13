import { randomBytes } from 'node:crypto';
import { db } from '@/_drizzle/db';
import {
  type InsertUser,
  type InsertUserOAuth,
  type OAuthProvider,
  type SelectUser,
  userOAuthAccountsTable,
  usersTable
} from '@/_drizzle/schemas';
import type { DbTransaction } from '@/types/db';
import { eq } from 'drizzle-orm';
import { getDoesUserExist } from '../getters/users';

const setNewUser = async (
  {
    email,
    username,
    firstName,
    lastName,
    password
  }: Pick<
    InsertUser,
    'email' | 'username' | 'firstName' | 'lastName' | 'password'
  >,
  externalTrx?: DbTransaction
): Promise<Pick<SelectUser, 'id' | 'role'>> => {
  const connection = externalTrx ?? db;

  const verificationToken = randomBytes(32).toString('hex');

  const [user] = await connection
    .insert(usersTable)
    .values({
      email,
      username,
      firstName,
      lastName,
      password,
      verificationToken
    })
    .returning({
      id: usersTable.id,
      role: usersTable.role
    });

  return user;
};

const updateUsersNames = async (
  {
    username,
    firstName,
    lastName,
    email
  }: Pick<SelectUser, 'username' | 'firstName' | 'lastName' | 'email'>,
  externalTrx?: DbTransaction
) => {
  const connection = externalTrx ?? db;

  return await connection
    .update(usersTable)
    .set({
      username,
      firstName: firstName ?? null,
      lastName: lastName ?? null
    })
    .where(eq(usersTable.email, email));
};

const setOAuthDetails = async (
  {
    provider,
    providerAccountId,
    userId
  }: Pick<InsertUserOAuth, 'provider' | 'providerAccountId' | 'userId'>,
  externalTrx?: DbTransaction
) => {
  const connection = externalTrx ?? db;

  return await connection
    .insert(userOAuthAccountsTable)
    .values({
      provider,
      providerAccountId: providerAccountId,
      userId: userId
    })
    .onConflictDoNothing();
};

const setUserOAuthDetails = async (
  {
    id,
    email,
    username,
    firstName,
    lastName
  }: Pick<InsertUser, 'id' | 'email' | 'username' | 'firstName' | 'lastName'>,
  provider: OAuthProvider
) => {
  return db.transaction(async trx => {
    // Check if user exists by email
    let user = await getDoesUserExist(email, trx);

    if (!user) {
      // Create new user if none exists
      const newUser = await setNewUser(
        {
          email,
          username,
          firstName: firstName ?? null,
          lastName: lastName ?? null
        },
        trx
      );

      if (newUser.id && newUser.role) {
        user = {
          id: newUser.id,
          role: newUser.role
        };
      }
    } else {
      await updateUsersNames(
        {
          username: username as string | null,
          firstName: (firstName ?? null) as string | null,
          lastName: (lastName ?? null) as string | null,
          email
        },
        trx
      );
    }

    if (id && user && user.id) {
      await setOAuthDetails(
        {
          provider,
          providerAccountId: id,
          userId: user.id
        },
        trx
      );
    }

    return user;
  });
};

export { setNewUser, updateUsersNames, setOAuthDetails, setUserOAuthDetails };
