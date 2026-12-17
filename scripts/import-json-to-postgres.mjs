import nextEnv from '@next/env';
import { Pool } from 'pg';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  throw new Error('Set DATABASE_URL before importing the local JSON records.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
});
const dataDirectory = path.join(process.cwd(), 'data');
const files = (await readdir(dataDirectory)).filter((file) => file.endsWith('.json')).sort();
let totalImported = 0;

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS jobboard_json_records (
      sequence BIGSERIAL PRIMARY KEY,
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      record JSONB NOT NULL,
      UNIQUE (collection, id)
    )
  `);

  for (const file of files) {
    const collection = path.basename(file, '.json');
    const records = JSON.parse(await readFile(path.join(dataDirectory, file), 'utf8'));
    if (!Array.isArray(records)) {
      throw new Error(`Expected an array in ${file}`);
    }

    const client = await pool.connect();
    let imported = 0;
    try {
      await client.query('BEGIN');
      for (const source of records) {
        const record = { ...source };
        if (record.id == null) {
          throw new Error(`Record without an id in ${file}`);
        }
        delete record.$id;
        delete record.$createdAt;
        delete record.$updatedAt;

        const result = await client.query(
          `INSERT INTO jobboard_json_records (collection, id, record)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (collection, id) DO NOTHING`,
          [collection, String(record.id), JSON.stringify(record)],
        );
        imported += result.rowCount ?? 0;
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    totalImported += imported;
    console.log(`${collection}: imported ${imported} of ${records.length} records`);
  }

  console.log(`Import complete: ${totalImported} records added.`);
} finally {
  await pool.end();
}
