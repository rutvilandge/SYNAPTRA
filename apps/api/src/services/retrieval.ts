import { Prisma } from '../generated/prisma/client.js';
import { prisma } from '../db/client.js';
import { embedText } from './gemini.js';
import { env } from '../config/env.js';

export interface RetrievedPassage {
  id: string;
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  content: string;
  semanticScore: number | null;
  keywordScore: number | null;
  fusedScore: number;
  semanticRank: number | null;
  keywordRank: number | null;
  rerankScore?: number;
}

interface RetrievalCandidate {
  id: string;
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  content: string;
  score: number;
}

async function rerank(query: string, candidates: RetrievedPassage[]): Promise<RetrievedPassage[]> {
  if (env.RERANKER_PROVIDER !== 'cohere' || candidates.length < 2) return candidates;
  const response = await fetch('https://api.cohere.com/v2/rerank', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.COHERE_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: env.COHERE_RERANK_MODEL, query, top_n: candidates.length, documents: candidates.map(({ content }) => ({ text: content })) }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Cohere reranking failed (${response.status}).`);
  const body = await response.json() as { results?: Array<{ index: number; relevance_score: number }> };
  if (!Array.isArray(body.results)) throw new Error('Cohere returned an invalid reranking response.');
  return body.results.flatMap(({ index, relevance_score }) => {
    const passage = candidates[index];
    return passage ? [{ ...passage, rerankScore: relevance_score }] : [];
  });
}

export interface RetrievalOptions {
  topK?: number;
  documentId?: string;
  rrfK?: number;
  conversationId?: string;
  mode?: 'hybrid' | 'semantic' | 'keyword';
  rerank?: boolean;
}

export async function retrieveHybrid(workspaceId: string, query: string, options: RetrievalOptions = {}) {
  const mode = options.mode ?? 'hybrid';
  const topK = Math.max(1, Math.min(options.topK ?? 8, 30));
  const rrfK = Math.max(1, Math.min(options.rrfK ?? 60, 200));
  const documentFilter = options.documentId ? Prisma.sql`AND d."id" = ${options.documentId}` : Prisma.empty;
  const limit = Math.min(topK * 3, 90);

  let semantic: RetrievalCandidate[] = [];
  if (mode !== 'keyword') {
    const vector = await embedText(query, 'RETRIEVAL_QUERY');
    const vectorText = `[${vector.join(',')}]`;
    semantic = await prisma.$queryRaw<RetrievalCandidate[]>(Prisma.sql`
    SELECT c."id", c."documentId", d."name" AS "documentName", c."pageNumber", c."content",
      GREATEST(0, 1 - (c."embedding" <=> ${vectorText}::vector)) AS score
    FROM "DocumentChunk" c JOIN "Document" d ON d."id" = c."documentId"
    JOIN "WorkspaceMembership" wm ON wm."workspaceId" = d."workspaceId"
    WHERE d."workspaceId" = ${workspaceId} AND wm."workspaceId" = ${workspaceId}
      AND d."status" = 'READY' AND c."embedding" IS NOT NULL ${documentFilter}
    ORDER BY c."embedding" <=> ${vectorText}::vector LIMIT ${limit}
    `);
  }

  const keyword = mode === 'semantic' ? [] : await prisma.$queryRaw<RetrievalCandidate[]>(Prisma.sql`
    SELECT c."id", c."documentId", d."name" AS "documentName", c."pageNumber", c."content",
      ts_rank_cd(to_tsvector('english', c."content"), websearch_to_tsquery('english', ${query})) AS score
    FROM "DocumentChunk" c JOIN "Document" d ON d."id" = c."documentId"
    WHERE d."workspaceId" = ${workspaceId} AND d."status" = 'READY'
      AND to_tsvector('english', c."content") @@ websearch_to_tsquery('english', ${query}) ${documentFilter}
    ORDER BY score DESC LIMIT ${limit}
  `);

  const rows = new Map<string, RetrievedPassage>();
  semantic.forEach((item, index) => rows.set(item.id, {
    ...item, semanticScore: Number(item.score), keywordScore: null, semanticRank: index + 1, keywordRank: null,
    fusedScore: mode === 'semantic' ? Number(item.score) : 1 / (rrfK + index + 1),
  }));
  keyword.forEach((item, index) => {
    const existing = rows.get(item.id);
    if (existing) {
      existing.keywordScore = Number(item.score);
      existing.keywordRank = index + 1;
      existing.fusedScore = mode === 'keyword' ? Number(item.score) : existing.fusedScore + 1 / (rrfK + index + 1);
    } else rows.set(item.id, {
      ...item, semanticScore: null, keywordScore: Number(item.score), semanticRank: null, keywordRank: index + 1,
      fusedScore: mode === 'keyword' ? Number(item.score) : 1 / (rrfK + index + 1),
    });
  });
  const candidates = [...rows.values()].sort((a, b) => b.fusedScore - a.fusedScore).slice(0, Math.min(topK * 3, 60));
  let results = candidates.slice(0, topK);
  let rerankerApplied = false;
  if (options.rerank !== false && env.RERANKER_PROVIDER === 'cohere' && candidates.length > 1) {
    try { results = (await rerank(query, candidates)).slice(0, topK); rerankerApplied = true; }
    catch (error) { console.warn('Optional reranking failed; using RRF ordering.', error instanceof Error ? error.message : 'unknown error'); }
  }
  await prisma.retrievalRecord.create({
    data: { workspaceId, query, method: rerankerApplied ? `${mode}_cohere` : mode === 'hybrid' ? 'hybrid_rrf' : mode, resultIds: results.map(({ id }) => id), ...(options.conversationId ? { conversationId: options.conversationId } : {}) },
  });
  return { results, diagnostics: { mode, semanticCount: semantic.length, keywordCount: keyword.length, fusedCount: rows.size, topK, rrfK, reranker: rerankerApplied ? 'cohere' : options.rerank === false ? 'off' : env.RERANKER_PROVIDER === 'disabled' ? 'not_configured' : 'disabled' } };
}
