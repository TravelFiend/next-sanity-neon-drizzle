import { db } from '@/_drizzle/db';
import { tempKeysTable, usersTable, type VerifyType } from '@/_drizzle/schemas';
import { sha256Base64Url } from '@/lib/utils/cryptoFunctions';
import { DbTransaction } from '@/types/db';
import { and, eq, gt, isNull, or } from 'drizzle-orm';
import 'server-only';

const getUserByTempKey = async (
  vKey: string,
  type: VerifyType,
  externalTrx?: DbTransaction,
  now: Date = new Date()
) => {
  if (!vKey) return null;

  const connection = externalTrx ?? db;

  const hashedToken = await sha256Base64Url(vKey);

  const [keyData] = await connection
    .select({
      keyId: tempKeysTable.id,
      userId: tempKeysTable.userId,
      email: usersTable.email,
      tokenHash: tempKeysTable.tokenHash
    })
    .from(tempKeysTable)
    .innerJoin(usersTable, eq(usersTable.id, tempKeysTable.userId))
    .where(
      and(
        eq(tempKeysTable.tokenHash, hashedToken),
        eq(tempKeysTable.type, type),
        or(isNull(tempKeysTable.expiresAt), gt(tempKeysTable.expiresAt, now))
      )
    );

  return keyData;
};

export { getUserByTempKey };
