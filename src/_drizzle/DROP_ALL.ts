/* eslint-disable no-console */
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import { config } from 'dotenv';

config({ path: '.env.local' });

async function dropDatabase(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set.');
    process.exit(1);
  }

  if (process.env.DATABASE_URL.includes('aws.neon.tech')) {
    console.log('Skipping drop on Neon DB');
    return;
  }

  console.log(
    'Connecting to:',
    process.env.DATABASE_URL.split('@')[1] || 'local'
  );

  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();
    const db = drizzle(client);

    console.warn('⚠️ Starting database wipe...');

    // 1. Drop all tables in the public schema
    const tablesResult = await client.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `);

    for (const row of tablesResult.rows) {
      console.log(`Dropping table: ${row.tablename}`);
      await db.execute(
        sql.raw(`DROP TABLE IF EXISTS "${row.tablename}" CASCADE`)
      );
    }

    // 2. Drop all custom enums
    const enumsResult = await client.query(`
      SELECT t.typname
      FROM pg_type t
      JOIN pg_enum e ON t.oid = e.enumtypid
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      GROUP BY t.typname
    `);

    for (const row of enumsResult.rows) {
      console.log(`Dropping enum: ${row.typname}`);
      await db.execute(sql.raw(`DROP TYPE IF EXISTS "${row.typname}" CASCADE`));
    }

    console.log('✅ All tables and enums dropped successfully.');
  } catch (error) {
    console.error('❌ Error dropping database objects:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

dropDatabase();
