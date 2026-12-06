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

Authentication uses the existing PostgreSQL project. `SESSION_TTL_DAYS` is optional and defaults to 30. Password hashes and session-token hashes stay in the database; cookies are HTTP-only and secure in production.

## Database deployment safety

Prisma migrations are tracked under `prisma/migrations`. `npm run db:deploy` uses `DIRECT_URL` and applies only unapplied migrations. It reported no pending migrations on the configured Neon database. Never run `migrate reset` against production. Review and commit migration SQL before deploying schema changes.

## Verification

Use the authenticated Vercel CLI to inspect deployments and request the production page and `/api/health`. Health reports process status only; it does not prove Auth or user-facing workflows. `npm run check:integrations` verifies database access, pgvector, Gemini embedding and answer generation, and Groq model access from a configured local environment.

Sign-up, sign-in, sign-out, session persistence, uploads, dashboard, and RAG should be verified against the deployed API. Email-based password recovery is not enabled because no email delivery provider is configured.
