import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';

let pool: Pool | undefined;
let schemaReady: Promise<void> | undefined;

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required when using PostgreSQL storage.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    });
  }

  return pool;
}

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(`
        CREATE TABLE IF NOT EXISTS jobboard_json_records (
          sequence BIGSERIAL PRIMARY KEY,
          collection TEXT NOT NULL,
          id TEXT NOT NULL,
          record JSONB NOT NULL,
          UNIQUE (collection, id)
        )
      `)
      .then(() => undefined)
      .catch((error: unknown) => {
        schemaReady = undefined;
        throw error;
      });
  }

  await schemaReady;
}

function cleanRecord<T extends Record<string, any>>(record: T): T {
  const clean = { ...record };
  delete clean.$id;
  delete clean.$createdAt;
  delete clean.$updatedAt;
  return clean;
}

export class PostgresStorage<T extends Record<string, any> = any> {
  constructor(
    private readonly collectionId: string,
    private readonly defaultValues: Record<string, any> = {},
  ) {
    if (!/^[a-zA-Z0-9_-]+$/.test(collectionId)) {
      throw new Error(`Invalid PostgreSQL storage collection name: ${collectionId}`);
    }
  }

  async readData(): Promise<T[]> {
    await ensureSchema();
    const result = await getPool().query<{ record: T }>(
      'SELECT record FROM jobboard_json_records WHERE collection = $1 ORDER BY sequence',
      [this.collectionId],
    );
    return result.rows.map((row) => row.record);
  }

  async findAll(): Promise<T[]> {
    return this.readData();
  }

  async findById(id: string | number): Promise<T | null> {
    await ensureSchema();
    const result = await getPool().query<{ record: T }>(
      'SELECT record FROM jobboard_json_records WHERE collection = $1 AND id = $2',
      [this.collectionId, String(id)],
    );
    return result.rows[0]?.record ?? null;
  }

  async findMany(filter: Partial<T>): Promise<T[]> {
    const data = await this.readData();
    return data.filter((item) => Object.entries(filter).every(([key, value]) => item[key] === value));
  }

  async create(data: Omit<T, 'id' | '$id' | '$createdAt' | '$updatedAt'> & { id?: string | number }): Promise<T> {
    await ensureSchema();
    const record: Record<string, any> = {
      ...this.defaultValues,
      ...data,
      id: data.id ?? randomUUID(),
    };
    const clean = cleanRecord(record);

    await getPool().query(
      'INSERT INTO jobboard_json_records (collection, id, record) VALUES ($1, $2, $3::jsonb)',
      [this.collectionId, String(clean.id), JSON.stringify(clean)],
    );
    return clean as T;
  }

  async update(id: string | number, updates: Partial<T>): Promise<T | null> {
    await ensureSchema();
    const changes = cleanRecord({ ...updates } as T);
    delete changes.id;

    const result = await getPool().query<{ record: T }>(
      `UPDATE jobboard_json_records
       SET record = record || $3::jsonb
       WHERE collection = $1 AND id = $2
       RETURNING record`,
      [this.collectionId, String(id), JSON.stringify(changes)],
    );
    return result.rows[0]?.record ?? null;
  }

  async delete(id: string | number): Promise<boolean> {
    await ensureSchema();
    const result = await getPool().query(
      'DELETE FROM jobboard_json_records WHERE collection = $1 AND id = $2',
      [this.collectionId, String(id)],
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  async count(filter?: Partial<T>): Promise<number> {
    if (filter) {
      return (await this.findMany(filter)).length;
    }

    await ensureSchema();
    const result = await getPool().query<{ count: string }>(
      'SELECT COUNT(*) AS count FROM jobboard_json_records WHERE collection = $1',
      [this.collectionId],
    );
    return Number(result.rows[0].count);
  }

  async importRecords(records: T[]): Promise<number> {
    await ensureSchema();
    const client = await getPool().connect();
    let imported = 0;

    try {
      await client.query('BEGIN');
      for (const source of records) {
        const record = cleanRecord({
          ...source,
          id: source.id ?? randomUUID(),
        }) as T;
        const result = await client.query(
          `INSERT INTO jobboard_json_records (collection, id, record)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (collection, id) DO NOTHING`,
          [this.collectionId, String(record.id), JSON.stringify(record)],
        );
        imported += result.rowCount ?? 0;
      }
      await client.query('COMMIT');
      return imported;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export async function closePostgresPool(): Promise<void> {
  if (pool) {
    const currentPool = pool;
    pool = undefined;
    schemaReady = undefined;
    await currentPool.end();
  }
}
