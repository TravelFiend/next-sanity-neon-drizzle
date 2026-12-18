import 'server-only';
import { randomBytes } from 'node:crypto';
import { db } from '@/_drizzle/db';
import {
  type InsertUser,
  type InsertUserOAuth,
  type OAuthProvider,
  type SelectUser,
  tempKeysTable,
  userOAuthAccountsTable,
  usersTable
} from '@/_drizzle/schemas';
import type { DbTransaction } from '@/types/db';
import { eq } from 'drizzle-orm';
import { getDoesUserExist } from '../getters/userGetters';
import { sha256Base64Url } from '@/lib/utils/cryptoFunctions';

const setNewUser = async (
  {
    email,
    username,
    firstName,
    lastName,
    password,
    role
  }: Pick<
    InsertUser,
    'email' | 'username' | 'firstName' | 'lastName' | 'password' | 'role'
  >,
  externalTrx?: DbTransaction
): Promise<
  Pick<SelectUser, 'id' | 'role' | 'email' | 'firstName' | 'username'> & {
    verificationKey: string;
  }
> => {
  const verificationKey = randomBytes(32).toString('hex');
  const tokenHash = await sha256Base64Url(verificationKey);
  const expiresAt =
    role === 'customer' ? null : new Date(Date.now() + 24 * 60 * 60 * 1000);

  const addUserAndTempKey = async (trx: DbTransaction) => {
    const [user] = await trx
      .insert(usersTable)
      .values({
        email,
        username,
        firstName,
        lastName,
        password,
        role
      })
      .returning({
        id: usersTable.id,
        role: usersTable.role,
        email: usersTable.email,
        firstName: usersTable.firstName,
        username: usersTable.username
      });

    await trx.insert(tempKeysTable).values({
      userId: user.id,
      type: 'new_customer',
      tokenHash,
      expiresAt
    });

    return {
      ...user,
      verificationKey
    };
  };

  return externalTrx
    ? addUserAndTempKey(externalTrx)
    : db.transaction(async trx => addUserAndTempKey(trx));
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
