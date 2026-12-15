import 'server-only';
import { eq } from 'drizzle-orm';
import {
  type PgColumn,
  type AnyPgTable,
  type SelectedFields
} from 'drizzle-orm/pg-core';
import { db } from '@/_drizzle/db';
import type { DbTransaction } from '@/types/db';

type ColumnKey<T extends AnyPgTable> = Extract<keyof T['_']['columns'], string>;

type InferSelectedRow<
  T extends AnyPgTable,
  C extends SelectedFields | undefined
> = C extends SelectedFields
  ? {
      [K in keyof C]: C[K] extends { _: { data: infer D; notNull: infer NN } }
        ? NN extends true
          ? D
          : D | null
        : unknown;
    }
  : T['_']['inferSelect'];

/**
 * Fetches a single record from a PostgreSQL table by matching a specific column value.
 *
 * @remarks
 * Uses `(table as unknown as Record<string, PgColumn>)[columnToSearch]` to resolve the
 * runtime column reference without relying on `any`.
 *
 * @template T - A Drizzle PostgreSQL table definition extending `AnyPgTable`.
 * @template K - A valid string column key belonging to table `T`.
 *
 * @param table - The Drizzle `pgTable` schema object to query.
 * @param columnToSearch - The column name on `table` to filter by (autocompleted from `T`).
 * @param ourValue - The value to match against `columnToSearch`.
 * @param options - Optional query modifiers.
 * @param options.columns - Subset of columns to select; omits unselected fields at runtime.
 * @param options.externalTrx - Existing Drizzle transaction instance to run this query inside.
 *
 * @returns The matched row, or `null` if no record is found.
 *
 * @example
 * const user = await getByColumn(usersTable, 'email', 'ada@example.com');
 */

const getByColumn = async <
  T extends AnyPgTable,
  K extends ColumnKey<T>,
  C extends SelectedFields | undefined
>(
  table: T,
  ourValue: T['_']['columns'][K]['_']['data'],
  columnToSearch: K,
  options?: {
    columns?: C;
    externalTrx?: DbTransaction;
  }
): Promise<InferSelectedRow<T, C> | null> => {
  const targetColumn = (table as unknown as Record<string, PgColumn>)[
    columnToSearch
  ];
  const connection: typeof db | DbTransaction = options?.externalTrx || db;

  const query = options?.columns
    ? (connection as any).select(options.columns)
    : (connection as any).select();

  const [result] = (await query
    .from(table)
    .where(eq(targetColumn, ourValue))
    .limit(1)) as Array<InferSelectedRow<T, C>>;

  return result ?? null;
};

export { getByColumn };
