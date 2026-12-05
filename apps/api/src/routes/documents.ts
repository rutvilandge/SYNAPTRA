import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { env } from '../config/env.js';
import { routeParam } from '../middleware/auth.js';
import { createDocument, indexDocument } from '../services/documents.js';

export const documentsRouter = Router({ mergeParams: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: env.UPLOAD_MAX_BYTES, files: 1, fields: 2 } });
documentsRouter.get('/', async (request, response, next) => {
  try {
    const documents = await prisma.document.findMany({
      where: { workspaceId: routeParam(request, 'workspaceId') },
      select: { id: true, name: true, mimeType: true, status: true, error: true, pageCount: true, createdAt: true, updatedAt: true, _count: { select: { chunks: true } } },
      orderBy: { createdAt: 'desc' },
    });
    response.json({ documents });
  } catch (error) { next(error); }
});

documentsRouter.post('/', upload.single('file'), async (request, response, next) => {
  try {
    if (!request.file) return response.status(400).json({ error: { code: 'FILE_REQUIRED', message: 'Choose a PDF, DOCX, or TXT file.' } });
    const workspaceId = routeParam(request, 'workspaceId');
    const result = await createDocument(workspaceId, request.file);
    if (result.duplicate) return response.status(409).json({ error: { code: 'DUPLICATE_DOCUMENT', message: 'This file is already in the workspace.', documentId: result.document.id } });
    await prisma.activityLog.create({ data: { workspaceId, userId: request.user!.id, action: 'document.uploaded', details: { documentId: result.document.id, name: result.document.name } } });
    try {
      const document = await indexDocument(workspaceId, result.document.id);
      await prisma.activityLog.create({ data: { workspaceId, userId: request.user!.id, action: 'document.processed', details: { documentId: document.id, chunks: document._count.chunks } } });
      response.status(201).json({ document });
    } catch (error) {
      response.status(422).json({ error: { code: 'PROCESSING_FAILED', message: error instanceof Error ? error.message : 'The document could not be processed.', documentId: result.document.id } });
    }
  } catch (error) { next(error); }
});

documentsRouter.post('/:documentId/retry', async (request, response, next) => {
  try {
    const document = await indexDocument(routeParam(request, 'workspaceId'), routeParam(request, 'documentId'));
    response.json({ document });
  } catch (error) { next(error); }
});

documentsRouter.get('/:documentId', async (request, response, next) => {
  try {
    const document = await prisma.document.findFirst({
      where: { id: routeParam(request, 'documentId'), workspaceId: routeParam(request, 'workspaceId') },
      select: { id: true, name: true, mimeType: true, status: true, error: true, pageCount: true, createdAt: true, updatedAt: true, chunks: { select: { id: true, ordinal: true, pageNumber: true, content: true }, orderBy: { ordinal: 'asc' } } },
    });
    if (!document) return response.status(404).json({ error: { code: 'DOCUMENT_NOT_FOUND', message: 'Document not found.' } });
    response.json({ document });
  } catch (error) { next(error); }
});

documentsRouter.get('/:documentId/file', async (request, response, next) => {
  try {
    const document = await prisma.document.findFirst({ where: { id: routeParam(request, 'documentId'), workspaceId: routeParam(request, 'workspaceId') }, select: { name: true, mimeType: true, storageData: true } });
    if (!document?.storageData) return response.status(404).json({ error: { code: 'DOCUMENT_NOT_FOUND', message: 'Stored file not found.' } });
    response.setHeader('Content-Type', document.mimeType);
    response.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(document.name)}`);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.send(Buffer.from(document.storageData));
  } catch (error) { next(error); }
});

documentsRouter.delete('/:documentId', async (request, response, next) => {
  try {
    const workspaceId = routeParam(request, 'workspaceId');
    const documentId = routeParam(request, 'documentId');
    const result = await prisma.document.deleteMany({ where: { id: documentId, workspaceId } });
    if (result.count === 0) return response.status(404).json({ error: { code: 'DOCUMENT_NOT_FOUND', message: 'Document not found.' } });
    await prisma.activityLog.create({ data: { workspaceId, userId: request.user!.id, action: 'document.deleted', details: { documentId } } });
    response.status(204).end();
  } catch (error) { next(error); }
});

export const searchInput = z.object({ query: z.string().trim().min(1).max(4000), topK: z.coerce.number().int().min(1).max(30).default(8), documentId: z.string().optional(), rrfK: z.coerce.number().int().min(1).max(200).default(60), mode: z.enum(['hybrid', 'semantic', 'keyword']).default('hybrid'), rerank: z.boolean().default(true) });
