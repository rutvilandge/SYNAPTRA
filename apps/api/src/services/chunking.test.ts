import { describe, expect, it } from 'vitest';
import { chunkPages } from './chunking.js';

describe('chunkPages', () => {
  it('creates deterministic overlapping chunks with stable ordinals', () => {
    const text = '0123456789'.repeat(60);
    const chunks = chunkPages([{ pageNumber: 3, text }], 300, 50);

    expect(chunks.map(({ ordinal }) => ordinal)).toEqual([0, 1, 2]);
    expect(chunks.map(({ text: chunk }) => chunk.length)).toEqual([300, 300, 100]);
    expect(chunks[0]?.text.slice(-50)).toBe(chunks[1]?.text.slice(0, 50));
    expect(chunks.every(({ pageNumber }) => pageNumber === 3)).toBe(true);
  });

  it('rejects overlap values that are not smaller than the chunk size', () => {
    expect(() => chunkPages([{ pageNumber: null, text: 'content' }], 300, 300)).toThrow('Chunk size must be greater than the overlap.');
  });

  it('skips blank pages while keeping original page references', () => {
    const chunks = chunkPages([
      { pageNumber: 1, text: '   ' },
      { pageNumber: 2, text: 'A useful source passage.' },
    ], 300, 40);

    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({ ordinal: 0, pageNumber: 2, text: 'A useful source passage.' });
  });
});
