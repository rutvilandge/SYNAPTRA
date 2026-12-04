import { prisma } from '../db/client.js';
import { env } from '../config/env.js';
import { embedText, generateGroundedAnswer } from '../services/gemini.js';
import Groq from 'groq-sdk';

let failed = false;
try {
  const [health] = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
  const [vectorExtension] = await prisma.$queryRaw<Array<{ enabled: boolean }>>`
    SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') AS enabled
  `;
  const tables = await prisma.$queryRaw<Array<{ table_name: string }>>`
    SELECT table_name FROM information_schema.tables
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
  const message = error instanceof Error ? error.message : 'Unknown database error';
  console.error(`Neon check failed: ${message.replace(/(?:postgres(?:ql)?|jdbc):[^\s"']+/gi, '[database URL redacted]')}`);
}

try {
  const vector = await embedText('Connectivity check: a small synthetic passage about ocean tides.');
  console.log(JSON.stringify({ geminiEmbedding: { connected: true, dimensions: vector.length } }));
} catch (error) {
  failed = true;
  const message = error instanceof Error ? error.message : 'Unknown Gemini error';
  console.error(`Gemini embedding check failed: ${message.replaceAll(env.GEMINI_API_KEY, '[API key redacted]')}`);
}

try {
  const answer = await generateGroundedAnswer('What does the passage mention?', [
    { id: 'connectivity-check', text: 'This synthetic test passage mentions ocean tides.' },
  ]);
  console.log(JSON.stringify({ geminiGeneration: { connected: answer.length > 0 } }));
} catch (error) {
  failed = true;
  const message = error instanceof Error ? error.message : 'Unknown Gemini error';
  console.error(`Gemini generation check failed: ${message.replaceAll(env.GEMINI_API_KEY, '[API key redacted]')}`);
}

try {
  const groq = new Groq({ apiKey: env.GROQ_API_KEY });
  const available = await groq.models.list();
  const modelAvailable = available.data.some(({ id }) => id === env.GROQ_MODEL);
  console.log(JSON.stringify({ groq: { authenticated: true, configuredModelAvailable: modelAvailable } }));
  if (!modelAvailable) failed = true;
} catch (error) {
  failed = true;
  const message = error instanceof Error ? error.message : 'Unknown Groq error';
  console.error(`Groq authentication/model check failed: ${message.replaceAll(env.GROQ_API_KEY, '[API key redacted]')}`);
}

try {
  if (failed) process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
