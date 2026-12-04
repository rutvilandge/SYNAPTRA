// Keep unit tests independent of developer credentials and production services.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgresql://test:test@localhost:5432/synaptra_test';
process.env.DIRECT_URL ??= 'postgresql://test:test@localhost:5432/synaptra_test';
process.env.GEMINI_API_KEY ??= 'test-gemini-key';
process.env.GROQ_API_KEY ??= 'test-groq-key';
