import 'server-only';
import { randomBytes } from 'crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/_drizzle/db';
import { getFullUser } from './userGetters';
import { tempKeysTable, type VerifyType } from '@/_drizzle/schemas';
import { DbTransaction } from '@/types/db';
import { sha256Base64Url } from '@/lib/utils/cryptoFunctions';

const getEmailDataFromEmailAddress = async (
  email: string,
  type: VerifyType
) => {
  return await db.transaction(async (trx: DbTransaction) => {
    const user = await getFullUser('email', email, trx);

    if (!user) return undefined;

    let newVKey;
    if (user.id) {
      newVKey = randomBytes(32).toString('hex');
      const hashedKey = await sha256Base64Url(newVKey);

      const existingVKey = await trx.query.tempKeysTable.findFirst({
        where: eq(tempKeysTable.tokenHash, hashedKey),
        columns: { tokenHash: true }
      });

      if (existingVKey) {
        await trx
          .update(tempKeysTable)
          .set({
            tokenHash: hashedKey,
            expiresAt: sql`now() + interval '1 hour'`
          })
          .where(eq(tempKeysTable.userId, user.id));
      } else {
        await trx.insert(tempKeysTable).values({
          userId: user.id,
          type,
          tokenHash: hashedKey
        });
      }
    }

    return {
      ...user,
      newVKey
    };
  });
};

export { getEmailDataFromEmailAddress };
