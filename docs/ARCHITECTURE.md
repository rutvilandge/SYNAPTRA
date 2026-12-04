# Architecture

## Current foundation

The app is an npm workspaces monorepo. The React/Vite frontend is served as a static Vercel output. An Express application provides local API routes and is exported through `api/index.ts` for Vercel serverless execution. `packages/shared` holds shared TypeScript contracts. The API validates configuration with Zod.

## Planned data and request flow

The intended product flow is workspace-scoped document upload, text extraction, chunking, embeddings and PostgreSQL storage, followed by hybrid retrieval, optional reranking, grounded generation, and citations linked to retrieved passages. These services are not yet implemented. Keep every data access scoped to an authenticated workspace membership and derive citations only from stored passages returned by retrieval.

## Deployment constraints

The Vercel API must remain request-oriented and stateless. Do not rely on a persistent local filesystem or background process. Select document storage and any asynchronous processing approach before implementing uploads; verify current pricing and platform limits first.
