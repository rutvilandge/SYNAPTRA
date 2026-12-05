# Vercel deployment

## Production project

- Vercel account: `rutvilandge`
- Project: `synaptra`
- GitHub repository: <https://github.com/rutvilandge/SYNAPTRA>
- Production URL: <https://synaptra-chi.vercel.app>
- Vercel serves the Vite SPA and the Express API through a serverless function in the same project.

The latest recorded successful deployment is `dpl_7ite9SDW1gboGTeScxzj9qb2Jgox`. The most recently pushed commit at that point is `42d00e4`. Verify the Vercel deployment and API health after pushing subsequent changes.

## Build and routing

`vercel.json` runs `npm run build`, writes the frontend to `apps/web/dist`, and includes `apps/api/dist/**` with the `api/index.js` serverless entry. `/api/*` routes to the Express app; all other paths fall back to `index.html` for React Router.

The root build generates Prisma Client, then builds shared contracts, the API, and the web workspace. The API runs on Vercel's Node.js serverless runtime; local `app.listen` is disabled when `VERCEL=1`.

## Environment variables

Production and Preview currently contain these names as sensitive values:

- `DATABASE_URL` — pooled Neon connection for runtime queries.
- `DIRECT_URL` — direct Neon connection for Prisma migrations.
- `GEMINI_API_KEY` — server-side embedding and grounded answer generation.
- `GROQ_API_KEY` — server-side citation claim verification.

Neon Auth is not activated yet. Once Managed Better Auth is enabled for the Neon branch, add the actual URL as both `NEON_AUTH_BASE_URL` (API) and `VITE_NEON_AUTH_URL` (Vite frontend) in local root `.env` and in Vercel Preview and Production. The `VITE_` value is the public Auth endpoint only; never put database or model credentials in a `VITE_` variable.

Add `http://localhost:5173` and `https://synaptra-chi.vercel.app` as trusted origins in the Neon Auth project. Add the desired Vercel preview origin pattern if preview authentication is needed.

## Database deployment safety

Prisma migrations are tracked under `prisma/migrations`. `npm run db:deploy` uses `DIRECT_URL` and applies only unapplied migrations. It reported no pending migrations on the configured Neon database. Never run `migrate reset` against production. Review and commit migration SQL before deploying schema changes.

## Verification

Use the authenticated Vercel CLI to inspect deployments and request the production page and `/api/health`. Health reports process status only; it does not prove Auth or user-facing workflows. `npm run check:integrations` verifies database access, pgvector, Gemini embedding and answer generation, and Groq model access from a configured local environment.

Sign-up, sign-in, sign-out, password reset, session persistence, uploads, dashboard, and RAG require Neon Auth configuration and a real test account before they can be verified end to end.
