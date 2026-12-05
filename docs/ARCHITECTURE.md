# Architecture

## Application structure

SYNAPTRA is an npm workspaces monorepo with three TypeScript projects:

- `apps/web`: React, Vite, React Router, and Neon Auth browser client.
- `apps/api`: Express routes and middleware, compiled to a Vercel Node serverless function.
- `packages/shared`: shared contracts and service types.

`api/index.js` dynamically imports the compiled ESM Express app. Vercel rewrites `/api/*` requests to that handler and serves the Vite single-page application for frontend routes.

## Authentication and access control

The browser uses `@neon/auth` Managed Better Auth and sends its session token as a bearer token to the API. The API verifies JWTs using the Neon Auth JWKS and checks workspace membership before workspace-scoped operations. Auth code is implemented, but the Neon branch has not yet provided an Auth URL; authenticated workflows are unavailable until `VITE_NEON_AUTH_URL` and `NEON_AUTH_BASE_URL` are configured.

## Database

Prisma ORM 7 uses the `prisma-client` generator at `apps/api/src/generated/prisma` and the Neon serverless driver adapter for pooled runtime queries. `prisma.config.ts` supplies `DIRECT_URL` to Prisma CLI migrations. The schema includes users, memberships, workspaces, documents, 768-dimensional vectors, conversations, messages, citations, retrieval records, evaluations, and activity logs.

Migrations enable pgvector and create vector and PostgreSQL full-text indexes. Workspace-owned records are queried with workspace identifiers and protected by membership middleware.

## Ingestion and grounded retrieval

Document uploads are validated, extracted from PDF/DOCX/TXT, split into overlapping chunks, embedded with Gemini `gemini-embedding-001`, and stored in PostgreSQL with pgvector vectors. Search combines cosine-similarity retrieval with PostgreSQL full-text search using Reciprocal Rank Fusion. Cohere reranking is an optional, disabled adapter.

For chat, retrieved passages are sent to Gemini's Interactions API for schema-constrained JSON containing an answer and citations restricted to supplied chunk IDs. Groq checks whether cited claims are supported by their passages. If first-pass evidence is empty or all claims fail verification, the API runs a wider corrective retrieval and drafts again. Answers without verified evidence are withheld or marked insufficient.

## Deployment constraints

The deployed app runs as Vercel static output plus serverless API in one project. Requests are stateless; generated Prisma code is included in the API function bundle. Uploaded source bytes are stored in PostgreSQL, not on local Vercel disk.

Production health and provider/database connectivity have been verified. End-to-end authenticated user workflows remain pending Neon Managed Better Auth activation and an Auth URL from the project owner.
