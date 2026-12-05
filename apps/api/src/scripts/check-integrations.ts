import { prisma } from '../db/client.js';
import { env } from '../config/env.js';
import { embedText, draftGroundedAnswer } from '../services/gemini.js';
import Groq from 'groq-sdk';

function safeErrorMessage(error: unknown): string {
  let message: string;
  if (error instanceof Error) message = `${error.name}: ${error.message}`;
  else if (typeof error === 'object' && error !== null) {
    const record = error as { name?: unknown; message?: unknown; code?: unknown };
    message = [record.name, record.message, record.code].filter((part): part is string => typeof part === 'string').join(': ') || 'Unknown error';
  } else message = typeof error === 'string' ? error : 'Unknown error';
  return message
    .replace(/(?:postgres(?:ql)?|jdbc):[^\s"']+/gi, '[database URL redacted]')
    .replaceAll(env.DATABASE_URL, '[database URL redacted]')
    .replaceAll(env.DIRECT_URL, '[database URL redacted]')
    .replaceAll(env.GEMINI_API_KEY, '[API key redacted]')
    .replaceAll(env.GROQ_API_KEY, '[API key redacted]');
}

let failed = false;
try {
  const [health] = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
  const [vectorExtension] = await prisma.$queryRaw<Array<{ enabled: boolean }>>`
    SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') AS enabled
  `;
  const tables = await prisma.$queryRaw<Array<{ table_name: string }>>`
    SELECT table_name::text AS table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  if (!health || !vectorExtension) throw new Error('Neon returned an incomplete connectivity response.');
  console.log(JSON.stringify({ neon: {
    connected: Number(health.ok) === 1,
    pgvectorEnabled: vectorExtension.enabled,
    existingTables: tables.map((row: { table_name: string }) => row.table_name),
  } }));
} catch (error) {
  failed = true;
  console.error(`Neon check failed: ${safeErrorMessage(error)}`);
}

try {
  const vector = await embedText('Connectivity check: a small synthetic passage about ocean tides.');
  console.log(JSON.stringify({ geminiEmbedding: { connected: true, dimensions: vector.length } }));
} catch (error) {
  failed = true;
  console.error(`Gemini embedding check failed: ${safeErrorMessage(error)}`);
}

try {
  const draft = await draftGroundedAnswer('What does the passage mention?', [
    { id: 'connectivity-check', text: 'This synthetic test passage mentions ocean tides.' },
  ]);
  console.log(JSON.stringify({ geminiGeneration: { connected: draft.answer.length > 0, citationIdsAllowed: draft.citations.every(({ chunkId }) => chunkId === 'connectivity-check') } }));
  if (!draft.answer) failed = true;
} catch (error) {
  failed = true;
  console.error(`Gemini generation check failed: ${safeErrorMessage(error)}`);
}

try {
  const groq = new Groq({ apiKey: env.GROQ_API_KEY });
  const available = await groq.models.list();
  const modelAvailable = available.data.some(({ id }) => id === env.GROQ_MODEL);
  console.log(JSON.stringify({ groq: { authenticated: true, configuredModelAvailable: modelAvailable } }));
  if (!modelAvailable) failed = true;
} catch (error) {
  failed = true;
  console.error(`Groq authentication/model check failed: ${safeErrorMessage(error)}`);
}

try {
  if (failed) process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
