import { env } from '../config/env.js';

export interface TextPage {
  pageNumber: number | null;
  text: string;
}

export interface TextChunk extends TextPage {
  ordinal: number;
}

export function chunkPages(pages: TextPage[], size = env.CHUNK_SIZE, overlap = env.CHUNK_OVERLAP): TextChunk[] {
  if (size <= overlap || overlap < 0) throw new Error('Chunk size must be greater than the overlap.');
  const chunks: TextChunk[] = [];
  for (const page of pages) {
    const normalized = page.text.replace(/\r\n/g, '\n').replace(/[\t ]+/g, ' ').trim();
    if (!normalized) continue;
    let start = 0;
    while (start < normalized.length) {
      let end = Math.min(start + size, normalized.length);
      if (end < normalized.length) {
        const boundary = Math.max(normalized.lastIndexOf('\n', end), normalized.lastIndexOf('. ', end), normalized.lastIndexOf(' ', end));
        if (boundary > start + Math.floor(size * 0.55)) end = boundary + (normalized[boundary] === '.' ? 1 : 0);
      }
      const content = normalized.slice(start, end).trim();
      if (content) chunks.push({ ordinal: chunks.length, pageNumber: page.pageNumber, text: content });
      if (end >= normalized.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }
  return chunks;
}
