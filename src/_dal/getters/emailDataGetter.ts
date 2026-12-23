import 'server-only';
import { randomBytes } from 'crypto';
import { and, eq } from 'drizzle-orm';
import { db } from '@/_drizzle/db';
import { getFullUser } from './userGetters';
import { tempKeysTable, type VerifyType } from '@/_drizzle/schemas';
import { sha256Base64Url } from '@/lib/utils/cryptoFunctions';
import { setTempKeyData, updateTempKeyData } from '../setters/verifySetters';
import type { DbTransaction } from '@/types/db';

const getEmailDataFromEmailAddress = async (
  email: string,
  type: VerifyType
) => {
  return await db.transaction(async (trx: DbTransaction) => {
    const user = await getFullUser('email', email, trx);

    if (!user) return undefined;

    const expiresAt =
      type === 'new_customer'
        ? null
        : new Date(Date.now() + 24 * 60 * 60 * 1000);

    const newVKey = randomBytes(32).toString('hex');
    const hashedKey = await sha256Base64Url(newVKey);

    const existingVKey = await trx.query.tempKeysTable.findFirst({
      where: and(
        eq(tempKeysTable.tokenHash, hashedKey),
        eq(tempKeysTable.type, type)
      ),
      columns: { id: true, expiresAt: true }
    });

    if (existingVKey?.expiresAt && existingVKey?.expiresAt > new Date()) {
      await updateTempKeyData(hashedKey, existingVKey.id, expiresAt, trx);
    } else {
      if (existingVKey) {
        await trx
          .delete(tempKeysTable)
          .where(eq(tempKeysTable.id, existingVKey.id));
      }

      await setTempKeyData(user.id, type, hashedKey, expiresAt, trx);
    }

    return {
      ...user,
      newVKey
    };
  });
};

export { getEmailDataFromEmailAddress };
