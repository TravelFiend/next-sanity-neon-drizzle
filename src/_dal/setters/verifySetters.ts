import 'server-only';
import { db } from '@/_drizzle/db';
import { tempKeysTable, usersTable, type VerifyType } from '@/_drizzle/schemas';
import { eq } from 'drizzle-orm';
import { getUserByVKey } from '../getters/verifyGetters';
import type { DbTransaction } from '@/types/db';

const verifyVKeyUser = async (vKey: string, type: VerifyType) => {
  if (!vKey) return { success: false };

  const now = new Date();

  return await db.transaction(async trx => {
    const keyData = await getUserByVKey(vKey, type, trx, now);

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

const setTempKeyData = async (
  userId: string,
  type: VerifyType,
  hashedKey: string,
  expiresAt: Date | null,
  externalTrx?: DbTransaction
) => {
  const connection = externalTrx ?? db;

  await connection.insert(tempKeysTable).values({
    userId,
    type,
    tokenHash: hashedKey,
    expiresAt
  });
};

const updateTempKeyData = async (
  hashedKey: string,
  vKeyId: number,
  expiresAt: Date | null,
  externalTrx?: DbTransaction
) => {
  const connection = externalTrx ?? db;

  return await connection
    .update(tempKeysTable)
    .set({
      tokenHash: hashedKey,
      expiresAt
    })
    .where(eq(tempKeysTable.id, vKeyId));
};

export { verifyVKeyUser, setTempKeyData, updateTempKeyData };
