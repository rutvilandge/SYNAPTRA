# API

## Base URLs

Local API: `http://localhost:4000/api`. The Vite development server proxies `/api` to the API. Vercel serves the API under same-origin `/api`.

## Health

`GET /api/health` returns `{ "status": "ok", "service": "SYNAPTRA" }`. It reports process health, not provider health.

## Authentication and access

Workspace routes require a valid SYNAPTRA session cookie and a matching workspace membership. The browser stores no bearer token or password; session cookies are HTTP-only and same-site.

## Authentication routes

- `POST /api/auth/signup` â€” create an account, starter workspace, and session (`{ name, email, password }`).
- `POST /api/auth/signin` â€” verify credentials and create a session (`{ email, password }`).
- `POST /api/auth/signout` â€” revoke the current session and clear its cookie.
- `GET /api/auth/session` â€” restore the current user or return `{ user: null }`.
- `PATCH /api/auth/profile` â€” update the signed-in user's display name.

## Workspace routes

- `GET /api/workspaces` — list the signed-in user's workspaces.
- `POST /api/workspaces` — create a workspace (`{ name }`).
- `PATCH /api/workspaces/:workspaceId` — rename an owner-managed workspace.
- `GET /api/workspaces/:workspaceId/overview` — workspace counts and recent activity.
- `GET /api/workspaces/:workspaceId/activity` — recent activity log.
- `GET|POST /api/workspaces/:workspaceId/members` — list members or add an existing user by email (owner only).
- `DELETE /api/workspaces/:workspaceId/members/:userId` — remove a member (owner only).

## Documents and retrieval

- `GET|POST /api/workspaces/:workspaceId/documents` — list documents or upload one multipart `file` (PDF, DOCX, UTF-8 TXT).
- `GET /api/workspaces/:workspaceId/documents/:documentId` — document and indexed passages.
- `GET /api/workspaces/:workspaceId/documents/:documentId/file` — download the original file.
- `POST /api/workspaces/:workspaceId/documents/:documentId/retry` — retry indexing.
- `DELETE /api/workspaces/:workspaceId/documents/:documentId` — remove document and dependent data.
- `POST /api/workspaces/:workspaceId/search` — hybrid semantic/full-text search; body `{ query, topK?, documentId?, rrfK? }`.

Uploads are bounded by `UPLOAD_MAX_BYTES` (default 2 MB, maximum 4 MB) and source files are stored in PostgreSQL bytea. Scanned image PDFs are not OCR'd.

## Chat and evaluation

- `GET|POST /api/workspaces/:workspaceId/conversations` — list or create conversations.
- `GET /api/workspaces/:workspaceId/conversations/:conversationId` — conversation with messages and citations.
- `POST /api/workspaces/:workspaceId/chat` — grounded answer (`{ question, conversationId?, topK? }`) with citation checks and retrieved evidence.
- `GET|POST /api/workspaces/:workspaceId/evaluations/datasets` — list or create evaluation datasets.
- `POST /api/workspaces/:workspaceId/evaluations/datasets/:datasetId/run` — run up to 10 dataset items and persist metrics/results.

All request bodies are validated with Zod. Provider keys are server-only and never returned to the browser.
