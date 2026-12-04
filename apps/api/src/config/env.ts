import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../../.env') });

const envSchema = z.object({
  NODE_ENV: z.preprocess((value) => value === '' ? undefined : value, z.enum(['development', 'test', 'production']).default('development')),
  API_PORT: z.preprocess((value) => value === '' ? undefined : value, z.coerce.number().int().positive().default(4000)),
  WEB_ORIGIN: z.preprocess((value) => value === '' ? undefined : value, z.string().url().default('http://localhost:5173')),
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  GEMINI_API_KEY: z.string().min(1),
  GROQ_API_KEY: z.string().min(1),
  NEON_AUTH_BASE_URL: z.preprocess((value) => value === '' ? undefined : value, z.string().url().optional()),
  VITE_NEON_AUTH_URL: z.preprocess((value) => value === '' ? undefined : value, z.string().url().optional()),
  COHERE_API_KEY: z.preprocess((value) => value === '' ? undefined : value, z.string().min(1).optional()),
  RERANKER_PROVIDER: z.preprocess((value) => value === '' ? undefined : value, z.enum(['disabled', 'cohere']).default('disabled')),
  COHERE_RERANK_MODEL: z.preprocess((value) => value === '' ? undefined : value, z.string().default('rerank-v3.5')),
  CHUNK_SIZE: z.preprocess((value) => value === '' ? undefined : value, z.coerce.number().int().min(300).max(3000).default(1200)),
  CHUNK_OVERLAP: z.preprocess((value) => value === '' ? undefined : value, z.coerce.number().int().min(0).max(800).default(160)),
  UPLOAD_MAX_BYTES: z.preprocess((value) => value === '' ? undefined : value, z.coerce.number().int().min(1024).max(4_000_000).default(2_000_000)),
  GROQ_MODEL: z.preprocess((value) => value === '' ? undefined : value, z.string().default('openai/gpt-oss-20b')),
});

const parsedEnv = envSchema.parse(process.env);
if (parsedEnv.RERANKER_PROVIDER === 'cohere' && !parsedEnv.COHERE_API_KEY) {
  throw new Error('COHERE_API_KEY is required when RERANKER_PROVIDER=cohere.');
}
export const env = parsedEnv;
