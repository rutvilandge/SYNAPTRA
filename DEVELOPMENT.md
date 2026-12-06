# Development guide

## Repository layout

- `apps/web`: React, Vite, TypeScript, Tailwind CSS, Motion, and Lucide frontend.
- `apps/api`: Express API, runtime environment validation, and API tests.
- `packages/shared`: contracts shared between the web app and API.
- `api/index.ts`: Vercel serverless entry point for the built Express API.
- `vercel.json`: builds all workspaces and routes `/api/*` to the serverless entry point; other paths use the SPA entry point.

## Local setup

Requirements: Node.js 20+ and npm 10+.

1. Run `npm install` at the repository root.
2. Copy `.env.example` to `.env` for local API settings.
3. Run `npm run dev` to start the API and web app together.
4. Open `http://localhost:5173`; check API health at `http://localhost:4000/api/health`.

## Commands

- `npm run build`: build shared contracts, API, then web app.
- `npm run typecheck`: strict TypeScript checks for all workspaces.
- `npm run lint`: lint the repository.
- `npm test`: run workspace tests.

The API validates server environment variables in `apps/api/src/config/env.ts`. The Neon and Gemini credentials are loaded locally through dotenv; the Prisma singleton is in `apps/api/src/db/client.ts`, and Gemini services are in `apps/api/src/services/gemini.ts`. Never put private values in `VITE_*` variables or commit `.env` files.

## Integration gates

Neon PostgreSQL and Gemini have local configuration. Authentication is owned by the API and PostgreSQL; optional reranking remains disabled until selected. The user requested Gemini for embeddings and generation; generation uses the current Interactions API. Never paste secrets into source files or commit them. Provider pricing and free-tier restrictions must be checked before enabling a service.
