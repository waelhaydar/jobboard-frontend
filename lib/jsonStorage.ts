import { promises as fs } from 'fs';
import path from 'path';

// GitHub storage configuration
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO; // format: "username/repo-name"
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

// Generic JSON storage utility
export class JsonStorage<T extends { id: string | number }> {
  private filePath: string;
  private filename: string;
  private useGitHub: boolean;

  constructor(filename: string) {
    this.filePath = path.join(process.cwd(), 'data', filename);
    this.filename = filename;
    this.useGitHub = !!(GITHUB_TOKEN && GITHUB_REPO);
  }

  async readData(): Promise<T[]> {
    if (this.useGitHub) {
      try {
        const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/data/${this.filename}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        });
        
        if (!response.ok) return [];
        
        const data = await response.json();
        const content = Buffer.from(data.content, 'base64').toString('utf8');
        return JSON.parse(content);
      } catch {
        return [];
      }
    }

    try {
      const fileContents = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(fileContents);
    } catch {
      return [];
    }
  }

  async writeData(data: T[]): Promise<void> {
    if (this.useGitHub) {
      try {
        console.log(`Writing to GitHub: ${this.filename}`);
        const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/data/${this.filename}`;
        
        // Get current file SHA
        let sha = '';
        try {
          const getResponse = await fetch(url, {
            headers: {
              'Authorization': `token ${GITHUB_TOKEN}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          });
          if (getResponse.ok) {
            const fileData = await getResponse.json();
            sha = fileData.sha;
            console.log(`Got SHA for ${this.filename}:`, sha);
          } else {
            console.log(`File ${this.filename} doesn't exist, will create new. Status:`, getResponse.status);
          }
        } catch (shaError) {
          console.log(`Error getting SHA for ${this.filename}:`, shaError);
        }

        // Update file
        const updateResponse = await fetch(url, {
          method: 'PUT',
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: `Update ${this.filename}`,
            content: Buffer.from(JSON.stringify(data, null, 2)).toString('base64'),
            branch: GITHUB_BRANCH,
            ...(sha && { sha })
          })
        });
        
        if (!updateResponse.ok) {
          const errorText = await updateResponse.text();
          console.error(`GitHub write failed for ${this.filename}:`, {
            status: updateResponse.status,
            statusText: updateResponse.statusText,
            error: errorText,
            url,
            hasToken: !!GITHUB_TOKEN,
            repo: GITHUB_REPO
          });
          throw new Error(`GitHub API error: ${updateResponse.status} - ${errorText}`);
        }
        
        console.log(`Successfully wrote to GitHub: ${this.filename}`);
      } catch (error) {
        console.error(`GitHub write failed for ${this.filename}:`, {
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : 'No stack',
          hasToken: !!GITHUB_TOKEN,
          repo: GITHUB_REPO
        });
        throw error; // Re-throw to let the caller know it failed
      }
      return;
    }

    try {
      const jsonData = JSON.stringify(data, null, 2);
      await fs.writeFile(this.filePath, jsonData, { 
        mode: 0o666,
        flag: 'w'
      });
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        await fs.mkdir(path.dirname(this.filePath), { recursive: true, mode: 0o755 });
        await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), { 
          mode: 0o666,
          flag: 'w'
        });
      } else {
        throw error;
      }
    }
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
