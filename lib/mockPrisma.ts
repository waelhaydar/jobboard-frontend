// Replace all Prisma usage with mock data
export const mockPrisma = {
  candidate: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  employer: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  job: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  admin: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  application: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  notification: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  interview: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  payment: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  newsItem: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  hiringContract: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  pendingCandidate: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  pendingEmployer: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  jobView: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  settings: { findMany: () => [], count: () => 0, findUnique: () => null, create: () => null, update: () => null, delete: () => null },
  $transaction: () => [0, 0, 0],
  $queryRaw: () => [{ test: 1 }]
};

export const prisma = mockPrisma;