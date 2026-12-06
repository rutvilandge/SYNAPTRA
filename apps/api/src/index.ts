import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { SERVICE_NAME, type HealthResponse } from '@synaptra/shared';
import { env } from './config/env.js';
import { requireAuth, requireWorkspaceMember } from './middleware/auth.js';
import { workspaceRouter } from './routes/workspaces.js';
import { documentsRouter } from './routes/documents.js';
import { ragRouter } from './routes/rag.js';
import { evaluationRouter } from './routes/evaluations.js';
import { authRouter } from './routes/auth.js';

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const deploymentOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
const allowedOrigins = new Set([env.WEB_ORIGIN, 'https://synaptra-chi.vercel.app', deploymentOrigin].filter((origin): origin is string => Boolean(origin)));
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)), credentials: true, methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'X-Workspace-Id'] }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false }));

app.get('/api/health', (_request, response) => {
  const body: HealthResponse = { status: 'ok', service: SERVICE_NAME };
  response.status(200).json(body);
});

app.use('/api/auth', authRouter);
app.use('/api/workspaces', requireAuth, workspaceRouter);
app.use('/api/workspaces/:workspaceId/documents', requireAuth, requireWorkspaceMember, documentsRouter);
app.use('/api/workspaces/:workspaceId', requireAuth, requireWorkspaceMember, ragRouter);
app.use('/api/workspaces/:workspaceId/evaluations', requireAuth, requireWorkspaceMember, evaluationRouter);

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  void _next;
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return response.status(status).json({ error: { code: error.code, message: error.code === 'LIMIT_FILE_SIZE' ? 'File exceeds the workspace upload limit.' : 'The upload request is invalid.' } });
  }
  const message = error instanceof Error ? error.message : 'Unexpected server error.';
  if (process.env.NODE_ENV !== 'production') console.error('API request failed:', message);
  return response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' } });
});

if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test' && process.env.VITEST !== 'true' && process.env.VERCEL !== '1') {
  app.listen(env.API_PORT, () => {
    console.info(`SYNAPTRA API listening on http://localhost:${env.API_PORT}`);
  });
}

export default app;
