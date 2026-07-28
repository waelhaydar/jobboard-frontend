import { Client, Databases, ID, Query } from 'node-appwrite';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || '')
  .setProject(process.env.APPWRITE_PROJECT_ID || '')
  .setKey(process.env.APPWRITE_API_KEY || '');

const databases = new Databases(client);
const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || '';

// Helper function to map appwrite document to our format (add id from $id)
function fromAppwriteDoc<T extends { $id?: string; id?: string }>(doc: any): T {
  return {
    ...doc,
    id: doc.$id
  } as T;
}

export class AppwriteStorage<T extends Record<string, any> = any> {
  private collectionId: string;
  private defaultValues: Record<string, any>;

  constructor(collectionId: string, defaultValues: Record<string, any> = {}) {
    this.collectionId = collectionId;
    this.defaultValues = defaultValues;
  }

  async readData(): Promise<T[]> {
    return this.findAll();
  }

  async findAll(): Promise<T[]> {
    try {
      // Appwrite default limit is 25, max per page is 5000
      // Use a high limit to get all documents in one request
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        [Query.limit(5000)]
      );
      return response.documents.map(fromAppwriteDoc) as T[];
    } catch (error) {
      console.error('AppwriteStorage findAll error:', error);
      return [];
    }
  }

  async findById(id: string | number): Promise<T | null> {
    try {
      const doc = await databases.getDocument(
        DATABASE_ID,
        this.collectionId,
        String(id)
      );
      return fromAppwriteDoc(doc) as T;
    } catch (error) {
      console.error('AppwriteStorage findById error:', error);
      return null;
    }
  }

  async findMany(filter: Partial<T>): Promise<T[]> {
    try {
      const queries: string[] = [Query.limit(5000)];
      for (const [key, value] of Object.entries(filter)) {
        if (key === 'id' || key === '$id') continue; // skip id in filter (use findById)
        queries.push(Query.equal(key, value));
      }
      const response = await databases.listDocuments(
        DATABASE_ID,
        this.collectionId,
        queries
      );
      return response.documents.map(fromAppwriteDoc) as T[];
    } catch (error) {
      console.error('AppwriteStorage findMany error:', error);
      return [];
    }
  }

  async create(data: Omit<T, 'id' | '$id' | '$createdAt' | '$updatedAt'> & { id?: string | number }): Promise<T> {
    try {
      const finalData = { ...this.defaultValues, ...data };
      if ('id' in finalData) delete finalData.id; // don't pass id to Appwrite
      const doc = await databases.createDocument(
        DATABASE_ID,
        this.collectionId,
        data.id ? String(data.id) : ID.unique(),
        finalData
      );
      return fromAppwriteDoc(doc) as T;
    } catch (error) {
      console.error('AppwriteStorage create error:', error);
      throw error;
    }
  }

  async update(id: string | number, updates: Partial<T>): Promise<T | null> {
    try {
      if ('id' in updates) delete updates.id;
      if ('$id' in updates) delete updates.$id;
      const doc = await databases.updateDocument(
        DATABASE_ID,
        this.collectionId,
        String(id),
        updates
      );
      return fromAppwriteDoc(doc) as T;
    } catch (error) {
      console.error('AppwriteStorage update error:', error);
      return null;
    }
  }

  async delete(id: string | number): Promise<boolean> {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        this.collectionId,
        String(id)
      );
      return true;
    } catch (error) {
      console.error('AppwriteStorage delete error:', error);
      return false;
    }
  }

  async count(filter?: Partial<T>): Promise<number> {
    const data = filter ? await this.findMany(filter) : await this.findAll();
    return data.length;
  }
}

// Initialize storage instances
export const adminStorage = new AppwriteStorage('admins');
export const candidateStorage = new AppwriteStorage('candidates');
export const employerStorage = new AppwriteStorage('employers', {
  approved: false,
  approvalStatus: 'pending',
  phoenixFlames: 0,
  featured: false
});
export const jobStorage = new AppwriteStorage('jobs', {
  status: 'active',
  applicationsCount: 0
});
export const applicationStorage = new AppwriteStorage('applications', {
  status: 'pending'
});
export const interviewStorage = new AppwriteStorage('interviews');
export const contractStorage = new AppwriteStorage('contracts');
export const notificationStorage = new AppwriteStorage('notifications', {
  read: false
});
export const paymentStorage = new AppwriteStorage('payments');
export const newsStorage = new AppwriteStorage('news');
export const cvDataStorage = new AppwriteStorage('cvData');
export const pendingCandidateStorage = new AppwriteStorage('pendingCandidates', {
  attempts: 0
});
export const pendingEmployerStorage = new AppwriteStorage('pendingEmployers', {
  attempts: 0
});
export const jobViewStorage = new AppwriteStorage('jobViews');
export const settingsStorage = new AppwriteStorage('settings', {
  cryptoCurrenciesCount: 5
});

// For compatibility with the code that imports pendingCandidates/Employers from authStorage
export const pendingCandidates = pendingCandidateStorage;
export const pendingEmployers = pendingEmployerStorage;
