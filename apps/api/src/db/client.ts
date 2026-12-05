import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client.js';
import { env } from '../config/env.js';

const prismaScope = globalThis as typeof globalThis & { synaptraPrisma?: PrismaClient };

const adapter = new PrismaNeon({ connectionString: env.DATABASE_URL });
export const prisma = prismaScope.synaptraPrisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') prismaScope.synaptraPrisma = prisma;
