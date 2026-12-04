# Database

## Current state

The Prisma schema now defines users (by Neon Auth subject), workspace memberships, documents, chunks with a 768-dimensional pgvector column, conversations, messages, citations, retrieval records, evaluation datasets/runs, and activity logs. The initial migrations have been applied to the supplied Neon database after confirming its public schema was empty. The migration enables pgvector and creates vector and full-text indexes.

## Planned model

Workspace ownership and membership must be enforced in application queries and supported with foreign keys and indexes. Embedding reads/writes need parameterized raw SQL because Prisma treats `vector(768)` as an unsupported scalar. Full-text and HNSW indexes require explicit SQL migrations.

The database is Neon PostgreSQL with pgvector and PostgreSQL full-text search. `DATABASE_URL` uses the supplied pooler endpoint; `DIRECT_URL` uses the corresponding direct endpoint for migrations. Both values are kept in ignored local `.env`; production variables are not configured. No existing data was found before the initial migrations ran.
