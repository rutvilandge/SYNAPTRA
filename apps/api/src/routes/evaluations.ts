import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client.js';
import { retrieveHybrid } from '../services/retrieval.js';
import { draftGroundedAnswer, verifyClaim } from '../services/groq.js';
import { routeParam } from '../middleware/auth.js';

export const evaluationRouter = Router({ mergeParams: true });
const itemSchema = z.object({ question: z.string().trim().min(1).max(2000), expectedAnswer: z.string().trim().max(4000).optional(), expectedDocumentIds: z.array(z.string()).max(50).default([]) });
const datasetSchema = z.object({ name: z.string().trim().min(1).max(120), items: z.array(itemSchema).min(1).max(100) });

evaluationRouter.get('/datasets', async (request, response, next) => {
  try {
    const datasets = await prisma.evaluationDataset.findMany({ where: { workspaceId: routeParam(request, 'workspaceId') }, orderBy: { updatedAt: 'desc' }, include: { _count: { select: { items: true } }, runs: { orderBy: { createdAt: 'desc' }, take: 5 } } });
    response.json({ datasets });
  } catch (error) { next(error); }
});

evaluationRouter.post('/datasets', async (request, response, next) => {
  try {
    const parsed = datasetSchema.safeParse(request.body);
    if (!parsed.success) return response.status(400).json({ error: { code: 'INVALID_DATASET', message: parsed.error.issues[0]?.message ?? 'Check the dataset fields.' } });
    const id = routeParam(request, 'workspaceId');
    const items = parsed.data.items.map(({ expectedAnswer, ...item }) => ({ ...item, ...(expectedAnswer ? { expectedAnswer } : {}) }));
    const dataset = await prisma.evaluationDataset.create({ data: { workspaceId: id, name: parsed.data.name, items: { create: items } }, include: { items: true } });
    await prisma.activityLog.create({ data: { workspaceId: id, userId: request.user!.id, action: 'evaluation.dataset.created', details: { datasetId: dataset.id, count: dataset.items.length } } });
    response.status(201).json({ dataset });
  } catch (error) { next(error); }
});

evaluationRouter.post('/datasets/:datasetId/run', async (request, response, next) => {
  let runId: string | undefined;
  try {
    const dataset = await prisma.evaluationDataset.findFirst({ where: { id: routeParam(request, 'datasetId'), workspaceId: routeParam(request, 'workspaceId') }, include: { items: { take: 10, orderBy: { id: 'asc' } } } });
    if (!dataset) return response.status(404).json({ error: { code: 'DATASET_NOT_FOUND', message: 'Evaluation dataset not found.' } });
    if (!dataset.items.length) return response.status(422).json({ error: { code: 'EMPTY_DATASET', message: 'Add test questions before running an evaluation.' } });
    const run = await prisma.evaluationRun.create({ data: { datasetId: dataset.id, status: 'running' } });
    runId = run.id;
    const rows = [];
    const recall: number[] = [];
    const precision: number[] = [];
    const reciprocalRank: number[] = [];
    const ndcg: number[] = [];
    const faithfulness: number[] = [];
    const answerRelevance: number[] = [];
    for (const item of dataset.items) {
      const { results } = await retrieveHybrid(dataset.workspaceId, item.question, { topK: 5 });
      const retrievedDocs = [...new Set(results.map(({ documentId }) => documentId))];
      const expected = new Set(item.expectedDocumentIds);
      if (expected.size) {
        const hits = retrievedDocs.filter((id) => expected.has(id));
        recall.push(hits.length / expected.size);
        precision.push(hits.length / 5);
        const firstRank = results.findIndex(({ documentId }) => expected.has(documentId));
        reciprocalRank.push(firstRank < 0 ? 0 : 1 / (firstRank + 1));
        const dcg = results.reduce((sum, result, index) => sum + (expected.has(result.documentId) ? 1 / Math.log2(index + 2) : 0), 0);
        const ideal = Array.from({ length: Math.min(expected.size, results.length) }, (_, index) => 1 / Math.log2(index + 2)).reduce((sum, score) => sum + score, 0);
        ndcg.push(ideal ? dcg / ideal : 0);
      }
      const draft = await draftGroundedAnswer(item.question, results);
      const checks = await Promise.all(draft.citations.map(async (citation) => {
        const passage = results.find(({ id }) => id === citation.chunkId);
        return passage ? verifyClaim(citation.claim, passage.content) : false;
      }));
      if (checks.length) faithfulness.push(checks.filter(Boolean).length / checks.length);
      if (item.expectedAnswer) {
        const tokens = (text: string) => new Set(text.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []);
        const expectedTokens = tokens(item.expectedAnswer);
        const answerTokens = tokens(draft.answer);
        const overlap = [...answerTokens].filter((token) => expectedTokens.has(token)).length;
        const p = answerTokens.size ? overlap / answerTokens.size : 0;
        const r = expectedTokens.size ? overlap / expectedTokens.size : 0;
        answerRelevance.push(p + r ? (2 * p * r) / (p + r) : 0);
      }
      rows.push({ itemId: item.id, retrievedDocumentIds: retrievedDocs, retrievedChunkIds: results.map(({ id }) => id), recallAt5: recall.at(-1) ?? null, precisionAt5: precision.at(-1) ?? null, reciprocalRank: reciprocalRank.at(-1) ?? null, nDCGAt5: ndcg.at(-1) ?? null, faithfulness: checks.length ? checks.filter(Boolean).length / checks.length : null, answerRelevanceTokenF1: item.expectedAnswer ? answerRelevance.at(-1) ?? 0 : null });
    }
    const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
    const metrics = {
      deterministicRetrieval: { recallAt5: mean(recall), precisionAt5: mean(precision), meanReciprocalRank: mean(reciprocalRank), nDCGAt5: mean(ndcg) },
      modelAssisted: { citationClaimFaithfulness: mean(faithfulness) },
      deterministicAnswerReference: { tokenF1Relevance: mean(answerRelevance) },
      completedItems: rows.length,
      itemResults: rows,
    };
    const updated = await prisma.evaluationRun.update({ where: { id: run.id }, data: { status: 'completed', metrics } });
    response.status(201).json({ run: updated });
  } catch (error) {
    if (runId) await prisma.evaluationRun.update({ where: { id: runId }, data: { status: 'failed', metrics: { error: 'The evaluation run could not be completed.' } } }).catch(() => undefined);
    next(error);
  }
});
