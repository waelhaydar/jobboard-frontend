import { promises as fs } from 'fs';
import path from 'path';

// Generic JSON storage utility
export class JsonStorage<T extends { id: string | number }> {
  private filePath: string;

  constructor(filename: string) {
    this.filePath = path.join(process.cwd(), 'data', filename);
  }

  async readData(): Promise<T[]> {
    try {
      const fileContents = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(fileContents);
    } catch (error) {
      // File doesn't exist or is empty, return empty array
      return [];
    }
  }

  async writeData(data: T[]): Promise<void> {
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async findAll(): Promise<T[]> {
    return this.readData();
  }

  async findById(id: string | number): Promise<T | null> {
    const data = await this.readData();
    return data.find(item => item.id === id) || null;
  }

  async findMany(filter: Partial<T>): Promise<T[]> {
    const data = await this.readData();
    return data.filter(item =>
      Object.entries(filter).every(([key, value]) =>
        (item as any)[key] === value
      )
    );
  }

  async create(item: Omit<T, 'id'> & { id?: string | number }): Promise<T> {
    const data = await this.readData();
    const newId = item.id || Date.now().toString();
    const newItem = { ...item, id: newId } as T;
    data.push(newItem);
    await this.writeData(data);
    return newItem;
  }

  async update(id: string | number, updates: Partial<T>): Promise<T | null> {
    const data = await this.readData();
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return null;

    data[index] = { ...data[index], ...updates };
    await this.writeData(data);
    return data[index];
  }

  async delete(id: string | number): Promise<boolean> {
    const data = await this.readData();
    const filteredData = data.filter(item => item.id !== id);
    if (filteredData.length === data.length) return false;

    await this.writeData(filteredData);
    return true;
  }

  async count(filter?: Partial<T>): Promise<number> {
    const data = filter ? await this.findMany(filter) : await this.readData();
    return data.length;
  }
}

// Initialize storage instances for all models
export const adminStorage = new JsonStorage<any>('admins.json');
export const candidateStorage = new JsonStorage<any>('candidates.json');
export const employerStorage = new JsonStorage<any>('employers.json');
export const jobStorage = new JsonStorage<any>('jobs.json');
export const applicationStorage = new JsonStorage<any>('applications.json');
export const interviewStorage = new JsonStorage<any>('interviews.json');
export const contractStorage = new JsonStorage<any>('contracts.json');
export const notificationStorage = new JsonStorage<any>('notifications.json');
export const paymentStorage = new JsonStorage<any>('payments.json');
export const newsStorage = new JsonStorage<any>('news.json');
export const cvDataStorage = new JsonStorage<any>('cvData.json');
export const pendingCandidateStorage = new JsonStorage<any>('pendingCandidates.json');
export const pendingEmployerStorage = new JsonStorage<any>('pendingEmployers.json');
export const jobViewStorage = new JsonStorage<any>('jobViews.json');
export const settingsStorage = new JsonStorage<any>('settings.json');
