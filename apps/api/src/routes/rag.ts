import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { searchInput } from './documents.js';
import { retrieveHybrid, type RetrievedPassage } from '../services/retrieval.js';
import { draftGroundedAnswer } from '../services/gemini.js';
import { verifyClaim } from '../services/groq.js';
import { routeParam } from '../middleware/auth.js';
import { chunkPages } from '../services/chunking.js';

export const ragRouter = Router({ mergeParams: true });

ragRouter.post('/search', async (request, response, next) => {
  try {
    const parsed = searchInput.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_QUERY', message: parsed.error.issues[0]?.message ?? 'Enter a search query.' } });
    const { results, diagnostics } = await retrieveHybrid(routeParam(request, 'workspaceId'), parsed.data.query, { topK: parsed.data.topK, rrfK: parsed.data.rrfK, mode: parsed.data.mode, rerank: parsed.data.rerank, ...(parsed.data.documentId ? { documentId: parsed.data.documentId } : {}) });
    response.json({ results, diagnostics });
  } catch (error) { next(error); }
});

const chunkPreviewInput = z.object({
  text: z.string().trim().min(1).max(20_000),
  chunkSize: z.coerce.number().int().min(300).max(3000),
  chunkOverlap: z.coerce.number().int().min(0).max(800),
}).refine(({ chunkSize, chunkOverlap }) => chunkOverlap < chunkSize, { message: 'Chunk overlap must be smaller than chunk size.', path: ['chunkOverlap'] });

ragRouter.post('/chunk-preview', (request, response) => {
  const parsed = chunkPreviewInput.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_CHUNK_SETTINGS', message: parsed.error.issues[0]?.message ?? 'Check the chunk settings.' } });
  const chunks = chunkPages([{ pageNumber: null, text: parsed.data.text }], parsed.data.chunkSize, parsed.data.chunkOverlap);
  return response.json({ chunks: chunks.map(({ ordinal, text }) => ({ ordinal, length: text.length, text })), settings: { chunkSize: parsed.data.chunkSize, chunkOverlap: parsed.data.chunkOverlap } });
});

const conversationInput = z.object({ conversationId: z.string().optional(), question: z.string().trim().min(1).max(8000), topK: z.coerce.number().int().min(1).max(20).default(8) });

async function answerWithEvidence(workspaceId: string, conversationId: string, question: string, topK: number) {
  const first = await retrieveHybrid(workspaceId, question, { topK, conversationId });
  let passages: RetrievedPassage[] = first.results;
  let draft = await draftGroundedAnswer(question, passages.map(({ id, content }) => ({ id, text: content })));
  let verified = await Promise.all(draft.citations.map(async (citation) => {
    const passage = passages.find(({ id }) => id === citation.chunkId);
    return { ...citation, passage, verified: passage ? await verifyClaim(citation.claim, passage.content) : false };
  }));
  let corrected = false;
  if (passages.length === 0 || verified.length === 0 || verified.every(({ verified: valid }) => !valid)) {
    const corrective = await retrieveHybrid(workspaceId, question, { topK: Math.min(20, Math.max(topK + 4, 12)), conversationId });
    const ids = new Set(passages.map(({ id }) => id));
    passages = [...passages, ...corrective.results.filter(({ id }) => !ids.has(id))];
    if (passages.length > first.results.length) {
      corrected = true;
      draft = await draftGroundedAnswer(question, passages.map(({ id, content }) => ({ id, text: content })));
      verified = await Promise.all(draft.citations.map(async (citation) => {
        const passage = passages.find(({ id }) => id === citation.chunkId);
        return { ...citation, passage, verified: passage ? await verifyClaim(citation.claim, passage.content) : false };
      }));
    }
  }
  return { draft, verified, passages, diagnostics: first.diagnostics, corrected };
}

ragRouter.get('/conversations', async (request, response, next) => {
  try {
    const conversations = await prisma.conversation.findMany({ where: { workspaceId: routeParam(request, 'workspaceId') }, orderBy: { updatedAt: 'desc' }, take: 100, include: { _count: { select: { messages: true } } } });
    response.json({ conversations });
  } catch (error) { next(error); }
});

ragRouter.post('/conversations', async (request, response, next) => {
  try {
    const title = z.string().trim().min(1).max(160).optional().parse(request.body?.title);
    const conversation = await prisma.conversation.create({ data: { workspaceId: routeParam(request, 'workspaceId'), ...(title ? { title } : {}) } });
    response.status(201).json({ conversation });
  } catch (error) { next(error); }
});

ragRouter.get('/conversations/:conversationId', async (request, response, next) => {
  try {
    const conversation = await prisma.conversation.findFirst({ where: { id: routeParam(request, 'conversationId'), workspaceId: routeParam(request, 'workspaceId') }, include: { messages: { orderBy: { createdAt: 'asc' }, include: { citations: { include: { documentChunk: { include: { document: { select: { id: true, name: true } } } } } } } } } });
    if (!conversation) return response.status(404).json({ error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' } });
    response.json({ conversation });
  } catch (error) { next(error); }
});

ragRouter.post('/chat', async (request, response, next) => {
  try {
    const parsed = conversationInput.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_QUESTION', message: parsed.error.issues[0]?.message ?? 'Enter a question.' } });
    const workspaceId = routeParam(request, 'workspaceId');
    let conversation = parsed.data.conversationId
      ? await prisma.conversation.findFirst({ where: { id: parsed.data.conversationId, workspaceId } })
      : null;
    if (parsed.data.conversationId && !conversation) return response.status(404).json({ error: { code: 'CONVERSATION_NOT_FOUND', message: 'Conversation not found.' } });
    if (!conversation) conversation = await prisma.conversation.create({ data: { workspaceId, title: parsed.data.question.slice(0, 80) } });
    const userMessage = await prisma.message.create({ data: { conversationId: conversation.id, role: 'user', content: parsed.data.question } });
    const result = await answerWithEvidence(workspaceId, conversation.id, parsed.data.question, parsed.data.topK);
    const hasVerifiedEvidence = result.verified.some(({ verified }) => verified);
    const answer = result.passages.length === 0 || !hasVerifiedEvidence
      ? (result.passages.length === 0 ? result.draft.answer : 'I could not verify enough supporting evidence in this workspace to answer that confidently.')
      : result.draft.answer;
    const assistantMessage = await prisma.message.create({
      data: { conversationId: conversation.id, role: 'assistant', content: answer,
        citations: { create: result.verified.flatMap(({ chunkId, claim, verified }) => result.passages.some(({ id }) => id === chunkId) ? [{ documentChunkId: chunkId, claim, verified }] : []) } },
      include: {
        citations: { include: { documentChunk: { include: { document: { select: { id: true, name: true } } } } } },
      },
    });
    await prisma.activityLog.create({ data: { workspaceId, userId: request.user!.id, action: 'conversation.message.created', details: { conversationId: conversation.id, messageId: assistantMessage.id } } });
    response.status(201).json({ conversationId: conversation.id, userMessage, answer: assistantMessage, evidence: result.passages, diagnostics: result.diagnostics, corrected: result.corrected, insufficientEvidence: !hasVerifiedEvidence });
  } catch (error) { next(error); }
});
