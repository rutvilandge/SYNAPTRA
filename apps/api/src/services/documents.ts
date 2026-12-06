import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import mammoth from 'mammoth';
import { DocumentStatus } from '../generated/prisma/enums.js';
import { prisma } from '../db/client.js';
import { env } from '../config/env.js';
import { chunkPages, type TextPage } from './chunking.js';
import { embedTexts } from './gemini.js';

// pdf-parse 1.x is CommonJS and runs its bundled local fixture when loaded via
// ESM's synthetic default import (module.parent is then unset). Load it through
// Node's CommonJS resolver so production uploads never try to open that fixture.
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse') as typeof import('pdf-parse');

export type SupportedDocumentType = 'application/pdf' | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' | 'text/plain';

export function validateFile(name: string, mimeType: string, data: Buffer): SupportedDocumentType {
  const extension = name.toLowerCase().split('.').pop();
  if (data.length === 0) throw new Error('The document is empty.');
  if (data.length > env.UPLOAD_MAX_BYTES) throw new Error(`File exceeds the ${Math.floor(env.UPLOAD_MAX_BYTES / 1_000_000)} MB upload limit.`);
  if (extension === 'pdf' && mimeType === 'application/pdf' && data.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  if (extension === 'docx' && (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || mimeType === 'application/octet-stream') && data.subarray(0, 2).toString('ascii') === 'PK') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (extension === 'txt' && (mimeType === 'text/plain' || mimeType === 'application/octet-stream') && !data.includes(0)) {
    try { new TextDecoder('utf-8', { fatal: true }).decode(data); } catch { throw new Error('Text files must use valid UTF-8 encoding.'); }
    return 'text/plain';
  }
  throw new Error('Upload a valid PDF, DOCX, or UTF-8 TXT document.');
}

async function extract(type: SupportedDocumentType, data: Buffer): Promise<{ pages: TextPage[]; pageCount: number | null }> {
  if (type === 'application/pdf') {
    const parsed = await pdfParse(data, { max: 500 });
    if (!parsed.text.trim()) throw new Error('No readable text was found in this PDF. Scanned image PDFs are not supported yet.');
    const pageTexts = parsed.text.split('\f');
    const pages = pageTexts.map((text, index) => ({ pageNumber: index + 1, text })).filter(({ text }) => text.trim());
    return { pages: pages.length ? pages : [{ pageNumber: 1, text: parsed.text }], pageCount: parsed.numpages || pages.length };
  }
  if (type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer: data });
    if (!result.value.trim()) throw new Error('No readable text was found in this DOCX file.');
    return { pages: [{ pageNumber: null, text: result.value }], pageCount: null };
  }
  const text = new TextDecoder('utf-8', { fatal: true }).decode(data);
  if (!text.trim()) throw new Error('The text file is empty.');
  return { pages: [{ pageNumber: null, text }], pageCount: null };
}

export async function indexDocument(workspaceId: string, documentId: string) {
  const document = await prisma.document.findFirst({ where: { id: documentId, workspaceId } });
  if (!document) throw new Error('Document not found.');
  if (!document.storageData) throw new Error('The stored source file is missing.');
  await prisma.document.update({ where: { id: documentId }, data: { status: DocumentStatus.PROCESSING, error: null } });
  await prisma.documentChunk.deleteMany({ where: { documentId } });
  try {
    const { pages, pageCount } = await extract(document.mimeType as SupportedDocumentType, Buffer.from(document.storageData));
    const chunks = chunkPages(pages);
    if (chunks.length === 0) throw new Error('No readable text was found in this document.');
    const vectors = await embedTexts(chunks.map(({ text }) => text));
    await prisma.documentChunk.createMany({ data: chunks.map(({ ordinal, pageNumber, text }) => ({ documentId, ordinal, pageNumber, content: text })) });
    const storedChunks = await prisma.documentChunk.findMany({ where: { documentId }, select: { id: true, ordinal: true }, orderBy: { ordinal: 'asc' } });
    if (storedChunks.length !== vectors.length) throw new Error('Document chunks could not be stored consistently.');
    for (let index = 0; index < storedChunks.length; index += 1) {
      await prisma.$executeRaw`UPDATE "DocumentChunk" SET "embedding" = ${`[${vectors[index]!.join(',')}]`}::vector WHERE "id" = ${storedChunks[index]!.id}`;
    }
    return await prisma.document.update({ where: { id: documentId }, data: { status: DocumentStatus.READY, error: null, pageCount }, include: { _count: { select: { chunks: true } } } });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Document processing failed.';
    await prisma.document.update({ where: { id: documentId }, data: { status: DocumentStatus.FAILED, error: detail.slice(0, 500) } }).catch(() => undefined);
    throw error;
  }
}

export function fileChecksum(data: Buffer) {
  return createHash('sha256').update(data).digest('hex');
}

export async function createDocument(workspaceId: string, file: Express.Multer.File) {
  const mimeType = validateFile(file.originalname, file.mimetype, file.buffer);
  const checksum = fileChecksum(file.buffer);
  const existing = await prisma.document.findUnique({ where: { workspaceId_checksum: { workspaceId, checksum } } });
  if (existing) return { duplicate: true as const, document: existing };
  const document = await prisma.document.create({ data: {
    workspaceId, name: file.originalname.slice(0, 255), mimeType, checksum, storageKey: 'postgres-bytea', storageData: Uint8Array.from(file.buffer), status: DocumentStatus.UPLOADED,
  } });
  return { duplicate: false as const, document };
}
