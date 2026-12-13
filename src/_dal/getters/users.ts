import { db } from '@/_drizzle/db';
import { usersTable } from '@/_drizzle/schemas';
import type { DbTransaction } from '@/types/db';
import { eq } from 'drizzle-orm';

const getDoesUserExist = async (email: string, externalTrx?: DbTransaction) => {
  const connection = externalTrx ?? db;

  return await connection.query.usersTable.findFirst({
    where: eq(usersTable.email, email),
    columns: { id: true, role: true }
  });
};

const getExistingUser = async (email: string, externalTrx?: DbTransaction) => {
  const connection = externalTrx ?? db;

  return await connection.query.usersTable.findFirst({
    where: eq(usersTable.email, email),
    columns: {
      id: true,
      role: true,
      email: true,
      password: true
    }
  });
};

const getFullUser = (id: string, externalTrx?: DbTransaction) => {
  const connection = externalTrx ?? db;

  return connection.query.usersTable.findFirst({
    columns: {
      id: true,
      role: true,
      email: true,
      firstName: true,
      lastName: true
    },
    where: eq(usersTable.id, id)
  });
};

export { getDoesUserExist, getExistingUser, getFullUser };
