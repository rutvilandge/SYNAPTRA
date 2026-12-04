# Deployment

## Current state

The repository has a Vercel configuration but has not been linked to a Vercel project or deployed. The GitHub repository is currently empty and the local project does not contain Git metadata, so GitHub synchronization is not available from this folder yet. The local Neon database is configured and migrations are applied; Vercel has no production variables configured.

## Vercel foundation

`vercel.json` runs the root `npm run build` command. This builds the shared package, Express API, and Vite frontend in dependency order. The output directory is `apps/web/dist`. Requests to `/api/*` are routed to the serverless handler at `api/index.ts`; remaining routes fall back to `index.html`.

The current handler imports the compiled API from `apps/api/dist`. Keep this build output included in the Vercel function bundle. Verify the complete Vercel build and health endpoint after the project is connected.

## Required future configuration

The following local integrations are configured in ignored `.env`: Neon PostgreSQL and Gemini. Add their values to the Vercel dashboard separately after connecting the Vercel project. Neon Auth configuration is still required. Do not enable paid services without owner approval. The production-facing Vercel environment and domain have not been configured.
