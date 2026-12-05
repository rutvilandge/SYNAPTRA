# Database

## Current state

The application uses the supplied Neon PostgreSQL project. Prisma ORM 7 generates a typed client into `apps/api/src/generated/prisma`; the API uses `@prisma/adapter-neon` with the pooled `DATABASE_URL`. Prisma CLI migrations use `DIRECT_URL` through root `prisma.config.ts`.

The schema covers users (keyed by the Neon Auth subject), workspaces and memberships, documents and chunks, conversations and messages, citations, retrieval records, evaluation datasets/runs, and activity logs. Document chunks store `vector(768)` embeddings. Migrations enable pgvector, create an HNSW cosine index, and add a GIN full-text index.

The configured database connected successfully. The integration check confirmed pgvector and the existing application/migration tables. `npm run db:deploy` reported no pending migrations; it did not reset or delete data.

## Runtime environment

- `DATABASE_URL`: pooled Neon URL used by Prisma Client in serverless API requests.
- `DIRECT_URL`: direct Neon URL used for migrations and administrative Prisma CLI commands.

Both are ignored in local `.env` files and set as sensitive Vercel Production and Preview values. Keep them server-side. `NEON_AUTH_BASE_URL` and `VITE_NEON_AUTH_URL` are still missing until Managed Better Auth is enabled for the Neon branch.

## Search and isolation

Vector operations use parameterized Prisma raw SQL because Prisma models `vector(768)` as `Unsupported`. The semantic query uses cosine distance. Keyword retrieval uses `to_tsvector('english', ...)` and `websearch_to_tsquery`. Hybrid search fuses rankings with Reciprocal Rank Fusion.

Workspace routes require a verified user session and membership middleware. Queries should continue to include a workspace identifier and preserve the existing foreign keys and cascades.

## Safe migration workflow

1. Change `prisma/schema.prisma` and add a reviewed migration under `prisma/migrations`.
2. Run `npm run db:generate`, `npm run typecheck`, and the API tests.
3. Inspect generated SQL for destructive or broad data changes.
4. Apply with `npm run db:deploy`, which uses `DIRECT_URL` and applies only pending migrations.
5. Verify database connectivity and pgvector with `npm run check:integrations`.

Never run `prisma migrate reset` against production or delete production records without explicit owner authorization.
