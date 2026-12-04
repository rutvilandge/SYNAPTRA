import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const embeddingModel = 'gemini-embedding-001';
const generationModel = 'gemini-3.5-flash-lite';
export const embeddingDimensions = 768;

const client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

export async function embedText(text: string, taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY' = 'RETRIEVAL_DOCUMENT'): Promise<number[]> {
  const input = text.trim();
  if (!input) throw new Error('Embedding input must not be empty.');

  const response = await client.models.embedContent({
    model: embeddingModel,
    contents: input,
    config: { outputDimensionality: embeddingDimensions, taskType },
  });
  const values = response.embeddings?.[0]?.values;
  if (!values || values.length !== embeddingDimensions || values.some((value) => !Number.isFinite(value))) {
    throw new Error('Gemini returned an invalid embedding vector.');
  }
  return values;
}

export async function embedTexts(texts: string[], taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY' = 'RETRIEVAL_DOCUMENT'): Promise<number[][]> {
  if (texts.length === 0 || texts.some((text) => !text.trim())) throw new Error('Embedding inputs must not be empty.');
  const vectors: number[][] = [];
  for (let offset = 0; offset < texts.length; offset += 64) {
    const batch = texts.slice(offset, offset + 64);
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await client.models.embedContent({
          model: embeddingModel,
          contents: batch,
          config: { outputDimensionality: embeddingDimensions, taskType },
        });
        const embeddings = response.embeddings?.map(({ values }) => values ?? []);
        if (!embeddings || embeddings.length !== batch.length || embeddings.some((values) => values.length !== embeddingDimensions || values.some((value) => !Number.isFinite(value)))) {
          throw new Error('Gemini returned an invalid embedding batch.');
        }
        vectors.push(...embeddings);
        lastError = undefined;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
      }
    }
    if (lastError) throw lastError;
  }
  return vectors;
}

export interface GroundingPassage {
  id: string;
  text: string;
}

export async function generateGroundedAnswer(question: string, passages: GroundingPassage[]): Promise<string> {
  const normalizedQuestion = question.trim();
  if (!normalizedQuestion) throw new Error('Question must not be empty.');
  if (passages.length === 0 || passages.every(({ text }) => !text.trim())) {
    return 'I do not have enough document evidence to answer that question.';
  }

  const evidence = passages.map(({ id, text }) => `<passage id="${id}">\n${text}\n</passage>`).join('\n\n');
  const interaction = await client.interactions.create({
    model: generationModel,
    store: false,
    input: `Answer the question using only the supplied document passages. If they do not support an answer, say that the evidence is insufficient. Do not rely on outside knowledge. Do not invent facts or source references.\n\nQuestion:\n${normalizedQuestion}\n\nDocument passages:\n${evidence}`,
  });
  const answer = interaction.output_text?.trim();
  if (!answer) throw new Error('Gemini returned no text answer.');
  return answer;
}

