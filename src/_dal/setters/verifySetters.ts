import 'server-only';
import { db } from '@/_drizzle/db';
import { tempKeysTable, usersTable, VerifyType } from '@/_drizzle/schemas';
import { eq } from 'drizzle-orm';
import { getUserByTempKey } from '../getters/verifyGetters';

const setVerified = async (vKey: string, type: VerifyType) => {
  if (!vKey) return { success: false };

  const now = new Date();

  return await db.transaction(async trx => {
    const keyData = await getUserByTempKey(vKey, type, trx, now);

    if (!keyData) {
      return {
        success: false,
        errors: {
          invalidOrExpired: ['Invalid or expired token']
        }
      };
    }

    const [user] = await trx
      .update(usersTable)
      .set({ verifiedAt: now })
      .where(eq(usersTable.id, keyData.userId))
      .returning({
        id: usersTable.id,
        role: usersTable.role
      });

    await trx.delete(tempKeysTable).where(eq(tempKeysTable.id, keyData.keyId));

    return {
      success: true,
      ...user
    };
  });
};

export { setVerified };
