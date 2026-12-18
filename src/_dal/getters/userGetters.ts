import 'server-only';
import { usersTable } from '@/_drizzle/schemas';
import type { DbTransaction } from '@/types/db';
import { getByColumn } from './genericGetters';

const getDoesUserExist = async (email: string, externalTrx?: DbTransaction) => {
  return getByColumn(usersTable, email, 'email', {
    columns: {
      id: usersTable.id,
      role: usersTable.role
    },
    externalTrx
  });
};

const getExistingUser = (email: string, externalTrx?: DbTransaction) => {
  return getByColumn(usersTable, email, 'email', {
    columns: {
      id: usersTable.id,
      role: usersTable.role,
      email: usersTable.email,
      password: usersTable.password,
      verifiedAt: usersTable.verifiedAt
    },
    externalTrx
  });
};

const getFullUser = (
  field: 'id' | 'email',
  value: string,
  externalTrx?: DbTransaction
) => {
  return getByColumn(usersTable, value, field, {
    columns: {
      id: usersTable.id,
      role: usersTable.role,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      username: usersTable.username,
      verifiedAt: usersTable.verifiedAt
    },
    externalTrx
  });
};

export { getDoesUserExist, getExistingUser, getFullUser };
