import { describe, expect, it } from 'vitest';
import { searchInput } from './documents.js';

describe('searchInput', () => {
  it('defaults to hybrid retrieval with safe bounded options', () => {
    expect(searchInput.parse({ query: 'customer onboarding' })).toMatchObject({
      query: 'customer onboarding',
      topK: 8,
      rrfK: 60,
      mode: 'hybrid',
      rerank: true,
    });
  });

  it('accepts explicit retrieval experiments and rejects out-of-range limits', () => {
    expect(searchInput.parse({ query: 'retention', mode: 'keyword', topK: 12, rerank: false })).toMatchObject({
      mode: 'keyword', topK: 12, rerank: false,
    });
    expect(searchInput.safeParse({ query: 'retention', mode: 'vector', topK: 100 })).toMatchObject({ success: false });
  });
});
