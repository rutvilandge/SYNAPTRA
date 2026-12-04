import { PrismaClient } from '@prisma/client';

const prismaScope = globalThis as typeof globalThis & { synaptraPrisma?: PrismaClient };

export const prisma = prismaScope.synaptraPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') prismaScope.synaptraPrisma = prisma;
