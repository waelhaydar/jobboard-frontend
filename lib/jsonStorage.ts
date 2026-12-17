import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PostgresStorage } from './postgresStorage';

const dataDirectory = path.join(process.cwd(), 'data');
const operationQueues = new Map<string, Promise<void>>();

async function withCollectionLock<T>(filePath: string, operation: () => Promise<T>): Promise<T> {
  const previous = operationQueues.get(filePath) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });

  operationQueues.set(filePath, current);
  await previous;

  try {
    return await operation();
  } finally {
    release();
    if (operationQueues.get(filePath) === current) {
      operationQueues.delete(filePath);
    }
  }
}

function hasErrorCode(error: unknown, code: string): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === code;
}

export class JsonStorage<T extends Record<string, any> = any> {
  private readonly filePath: string;

  constructor(collectionId: string, private readonly defaultValues: Record<string, any> = {}) {
    if (!/^[a-zA-Z0-9_-]+$/.test(collectionId)) {
      throw new Error(`Invalid JSON storage collection name: ${collectionId}`);
    }

    this.filePath = path.join(dataDirectory, `${collectionId}.json`);
  }

  private async readDataUnsafe(): Promise<T[]> {
    await mkdir(dataDirectory, { recursive: true });

    let contents: string;
    try {
      contents = await readFile(this.filePath, 'utf8');
    } catch (error) {
      if (!hasErrorCode(error, 'ENOENT')) {
        throw error;
      }

      try {
        await writeFile(this.filePath, '[]\n', { encoding: 'utf8', flag: 'wx' });
        return [];
      } catch (createError) {
        if (!hasErrorCode(createError, 'EEXIST')) {
          throw createError;
        }
        contents = await readFile(this.filePath, 'utf8');
      }
    }

    const data: unknown = JSON.parse(contents);
    if (!Array.isArray(data)) {
      throw new Error(`JSON storage file must contain an array: ${this.filePath}`);
    }
    return data as T[];
  }

  private async writeDataUnsafe(data: T[]): Promise<void> {
    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(temporaryPath, this.filePath);
  }

  async readData(): Promise<T[]> {
    return withCollectionLock(this.filePath, () => this.readDataUnsafe());
  }

  async findAll(): Promise<T[]> {
    return this.readData();
  }

  async findById(id: string | number): Promise<T | null> {
    return withCollectionLock(this.filePath, async () => {
      const data = await this.readDataUnsafe();
      return data.find((item) => String(item.id ?? item.$id) === String(id)) ?? null;
    });
  }

  async findMany(filter: Partial<T>): Promise<T[]> {
    return withCollectionLock(this.filePath, async () => {
      const data = await this.readDataUnsafe();
      return data.filter((item) => Object.entries(filter).every(([key, value]) => item[key] === value));
    });
  }

  async create(data: Omit<T, 'id' | '$id' | '$createdAt' | '$updatedAt'> & { id?: string | number }): Promise<T> {
    return withCollectionLock(this.filePath, async () => {
      const entries = await this.readDataUnsafe();
      const record: Record<string, any> = {
        ...this.defaultValues,
        ...data,
        id: data.id ?? randomUUID(),
      };
      delete record.$id;
      delete record.$createdAt;
      delete record.$updatedAt;

      entries.push(record as T);
      await this.writeDataUnsafe(entries);
      return record as T;
    });
  }

  async update(id: string | number, updates: Partial<T>): Promise<T | null> {
    return withCollectionLock(this.filePath, async () => {
      const entries = await this.readDataUnsafe();
      const index = entries.findIndex((item) => String(item.id ?? item.$id) === String(id));
      if (index === -1) {
        return null;
      }

      const changes: Record<string, any> = { ...updates };
      delete changes.id;
      delete changes.$id;
      delete changes.$createdAt;
      delete changes.$updatedAt;

      const updated = { ...entries[index], ...changes, id: entries[index].id ?? entries[index].$id };
      entries[index] = updated;
      await this.writeDataUnsafe(entries);
      return updated;
    });
  }

  async delete(id: string | number): Promise<boolean> {
    return withCollectionLock(this.filePath, async () => {
      const entries = await this.readDataUnsafe();
      const index = entries.findIndex((item) => String(item.id ?? item.$id) === String(id));
      if (index === -1) {
        return false;
      }

      entries.splice(index, 1);
      await this.writeDataUnsafe(entries);
      return true;
    });
  }

  async count(filter?: Partial<T>): Promise<number> {
    return withCollectionLock(this.filePath, async () => {
      const data = await this.readDataUnsafe();
      if (!filter) {
        return data.length;
      }
      return data.filter((item) => Object.entries(filter).every(([key, value]) => item[key] === value)).length;
    });
  }
}

function createStorage<T extends Record<string, any> = any>(
  collectionId: string,
  defaultValues: Record<string, any> = {},
): JsonStorage<T> | PostgresStorage<T> {
  if (process.env.DATABASE_URL || process.env.NODE_ENV === 'production') {
    return new PostgresStorage<T>(collectionId, defaultValues);
  }
  return new JsonStorage<T>(collectionId, defaultValues);
}

export const adminStorage = createStorage('admins');
export const candidateStorage = createStorage('candidates');
export const employerStorage = createStorage('employers', {
  approved: false,
  approvalStatus: 'pending',
  phoenixFlames: 0,
  featured: false,
});
export const jobStorage = createStorage('jobs', {
  status: 'active',
  applicationsCount: 0,
});
export const applicationStorage = createStorage('applications', {
  status: 'pending',
});
export const interviewStorage = createStorage('interviews');
export const contractStorage = createStorage('contracts');
export const notificationStorage = createStorage('notifications', {
  read: false,
});
export const paymentStorage = createStorage('payments');
export const newsStorage = createStorage('news');
export const cvDataStorage = createStorage('cvData');
export const pendingCandidateStorage = createStorage('pendingCandidates', {
  attempts: 0,
});
export const pendingEmployerStorage = createStorage('pendingEmployers', {
  attempts: 0,
});
export const jobViewStorage = createStorage('jobViews');
export const settingsStorage = createStorage('settings', {
  cryptoCurrenciesCount: 5,
});

export const pendingCandidates = pendingCandidateStorage;
export const pendingEmployers = pendingEmployerStorage;
