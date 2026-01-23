// Replace all Prisma imports with this mock
export const prisma = {
  // Mock all database operations to return empty results or success
  candidate: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  employer: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 }),
    aggregate: async () => ({ _sum: { phoenixFlames: 0 } })
  },
  job: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 'job1' }),
    update: async () => ({ id: 'job1' }),
    delete: async () => ({ id: 'job1' }),
    upsert: async () => ({ id: 'job1' })
  },
  admin: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  application: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    updateMany: async () => ({ count: 0 }),
    delete: async () => ({ id: 1 }),
    deleteMany: async () => ({ count: 0 }),
    upsert: async () => ({ id: 1 })
  },
  notification: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    createMany: async () => ({ count: 0 }),
    update: async () => ({ id: 1 }),
    updateMany: async () => ({ count: 0 }),
    delete: async () => ({ id: 1 }),
    deleteMany: async () => ({ count: 0 }),
    upsert: async () => ({ id: 1 })
  },
  interview: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  payment: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    aggregate: async () => ({ _sum: { amount: 0, phoenixFlames: 0 }, _count: { _all: 0 } })
  },
  newsItem: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  hiringContract: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  pendingCandidate: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  pendingEmployer: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  jobView: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  settings: {
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    count: async () => 0,
    create: async () => ({ id: 1 }),
    update: async () => ({ id: 1 }),
    delete: async () => ({ id: 1 }),
    upsert: async () => ({ id: 1 })
  },
  $transaction: async () => [0, 0, 0],
  $queryRaw: async () => [{ test: 1 }],
  $connect: async () => {},
  $disconnect: async () => {}
};