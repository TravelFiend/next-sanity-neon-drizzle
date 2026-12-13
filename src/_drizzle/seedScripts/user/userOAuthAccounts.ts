import { db } from '../../db';
import {
  type SelectUser,
  type SelectUserOAuth,
  userOAuthAccountsTable,
  usersTable
} from '../../schemas';
import { v4 as uuid } from 'uuid';

export const seedUserOAuthAccounts = async () => {
  const allUsers: SelectUser[] = await db.select().from(usersTable);

  const rows: Array<SelectUserOAuth> = [];

  const providers = ['discord', 'google', 'facebook', 'github'] as const;
  type Provider = (typeof providers)[number];

  for (const user of allUsers) {
    for (const provider of providers) {
      rows.push({
        userId: user.id as string,
        provider: provider as Provider,
        providerAccountId: `${provider}-${uuid()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }

  await db.insert(userOAuthAccountsTable).values(rows);
  // eslint-disable-next-line no-console
  console.log('✅ User OAuth accounts seeded!');
};
