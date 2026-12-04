# SYNAPTRA

SYNAPTRA is a workspace based document research application. It stores uploaded files and extracted text in PostgreSQL, indexes overlapping text chunks with Gemini embeddings, retrieves evidence with semantic and keyword search, and drafts cited answers with Groq.

> Implementation status: this repository contains a working local application and production build. Neon database connectivity and migrations were verified. Production publication is not complete: this directory has no Git metadata, and the available Vercel token is invalid. Authentication activation and a third-party reranker are account or configuration gates.

## Contents

- [At a glance](#at-a-glance)
- [What the product does](#what-the-product-does)
- [Feature status](#feature-status)
- [Architecture](#architecture)
- [Technology](#technology)
- [Repository layout](#repository-layout)
- [Requirements](#requirements)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Run and build](#run-and-build)
- [Data model](#data-model)
- [Document ingestion](#document-ingestion)
- [Retrieval and answer generation](#retrieval-and-answer-generation)
- [HTTP API](#http-api)
- [Security](#security)
- [Testing and verification](#testing-and-verification)
- [Vercel deployment](#vercel-deployment)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Future work](#future-work)
- [Related documentation](#related-documentation)

## At a glance

| Area | Current implementation |
| --- | --- |
| Frontend | React, Vite, TypeScript, workspace dashboard |
| API | Express, TypeScript, Zod validation |
| Database | Neon PostgreSQL with pgvector |
| ORM | Prisma schema, client and migrations |
| Embeddings | Google Gemini `gemini-embedding-001`, 768 dimensions |
| Answer model | Groq API, configured as `openai/gpt-oss-20b` |
| Search | PostgreSQL full text plus pgvector cosine search |
| Fusion | Reciprocal Rank Fusion |
| Optional reranking | Cohere Rerank v2 adapter, disabled by default |
| Deployment target | Vercel configuration exists; account deployment is pending |
| License | No license has been selected |

### Problem

Teams often have useful knowledge distributed across reports, handbooks, notes and reference files. Finding a specific passage can take longer than reading the answer once it is found.

SYNAPTRA provides a shared workspace for organizing reference documents and asking questions against their contents. It associates retrieved evidence with responses so a reader can inspect the passages behind an answer.

### Objectives

- Keep documents scoped to workspaces and their authorized members.
- Make uploaded source files retrievable alongside extracted text.
- Combine lexical matching with semantic similarity.
- Retain passage references and retrieval records for inspection.
- Provide a usable web dashboard for documents, search, chat and evaluation.
- Keep model credentials on the server.
- Use migrations to make database structure repeatable.

### Intended users

- Small teams that share a set of reference documents.
- Researchers who need passage level answers across a bounded corpus.
- Analysts who want to compare a generated response with source passages.
- Developers evaluating a practical retrieval augmented generation workflow.

This repository does not currently implement enterprise identity management, legal discovery controls, or a compliance certification. Do not assume those properties from the presence of workspace membership features.

### Differentiators

- Both semantic and full text retrieval run against the same PostgreSQL data store.
- The response pipeline validates citation identifiers against retrieved chunks.
- Retrieval and citation records are persisted for later inspection.
- The reranker is opt in, so standard use does not silently call a second model provider.
- Upload content can be retained in PostgreSQL rather than an unconfigured object store.

## What the product does

1. A user signs in through Neon Managed Better Auth when that service is enabled and configured.
2. A user creates a workspace or opens a workspace where they are a member.
3. A workspace member uploads a supported document.
4. The API extracts text, splits it into chunks and requests Gemini embeddings.
5. Document metadata, bytes, chunks, vectors and processing state are stored in PostgreSQL.
6. A user searches or asks a question in the workspace.
7. The API retrieves passages with semantic and lexical search, then fuses result rankings.
8. The API optionally reranks candidates when Cohere is explicitly configured.
9. Groq drafts an answer from the supplied evidence and returns citation references.
10. The API verifies citation identifiers and stores the interaction and retrieval details.

The answer model is Groq in this implementation. Gemini is used for embeddings. Gemini generation compatibility was checked separately, but chat does not currently route through Gemini.

## Feature status

Status terms in this table describe repository behavior, not service account setup.

| Feature | Status | Notes |
| --- | --- | --- |
| Responsive landing page | Implemented | Describes the implemented workflow without sample evidence claims. |
| Sign in and user identity | Partial | Neon Auth client and JWT verification exist; Managed Better Auth must be enabled and URLs configured. |
| Workspace creation | Implemented | Create and list workspace routes are present. |
| Workspace membership | Implemented | Member listing, invitations by user identifier, and member removal are present. |
| Workspace isolation | Implemented | Routes check membership and scope database operations to a workspace. |
| PDF text extraction | Implemented | Text extraction uses a PDF parser; scanned image OCR is not implemented. |
| DOCX text extraction | Implemented | Extracts document text; page numbers are not available. |
| UTF-8 text extraction | Implemented | Plain text is decoded as UTF-8. |
| File storage | Implemented | File bytes are stored in PostgreSQL `BYTEA`. |
| Automatic OCR | Planned | No OCR service or OCR worker is configured. |
| Chunking | Implemented | Overlapping character windows with boundary adjustment. |
| Gemini embeddings | Implemented | `gemini-embedding-001`, 768 dimensions, batched requests. |
| Semantic search | Implemented | pgvector cosine distance query. |
| Full text search | Implemented | PostgreSQL text search and GIN index. |
| Hybrid search | Implemented | Semantic and lexical rankings are combined. |
| Reciprocal Rank Fusion | Implemented | Rank based fusion with configurable top K. |
| Cohere reranking | Partial | Adapter exists; disabled unless provider and API key are configured. |
| Grounded chat | Implemented | Groq JSON response is grounded in retrieved chunks. |
| Citation verification | Implemented | Citation IDs must belong to retrieved evidence and claims are checked. |
| Corrective retrieval | Implemented | A weak evidence case triggers a broader retrieval attempt. |
| Conversation history | Partial | Messages persist, but prior conversation turns are not included in generation prompts. |
| Streaming responses | Planned | Responses are currently returned after generation completes. |
| Evaluation API | Implemented | Dataset runs calculate retrieval and answer metrics. |
| Evaluation UI | Partial | UI-created items currently have no expected document IDs, so retrieval metrics can be null. |
| Vercel configuration | Implemented | Build, function inclusion and rewrite configuration are present. |
| Live Vercel deployment | Pending | Valid Vercel authentication and production environment variables are required. |
| Git remote publication | Pending | This working directory currently has no Git metadata or configured remote. |

## Architecture

### System overview

```mermaid
flowchart LR
  Browser[React browser app] -->|HTTPS /api| Vercel[Vercel function]
  Vercel --> API[Express API]
  API --> Auth[Neon Managed Auth JWKS]
  API --> DB[(Neon PostgreSQL + pgvector)]
  API --> Gemini[Gemini embeddings API]
  API --> Groq[Groq answer API]
  API -. optional reranking .-> Cohere[Cohere Rerank API]
```

The browser calls same-origin API paths. The server verifies bearer tokens, authorizes workspace membership, interacts with PostgreSQL, and calls configured model providers.

### Request boundaries

- The browser is treated as an untrusted client.
- API route handlers validate input and authenticate protected requests.
- Workspace routes authorize membership before returning workspace data.
- Database access is performed by server code using Prisma or parameterized SQL.
- Model providers receive the minimum prompt and passage data needed for the operation.
- Provider calls are external data transfers and should be considered in deployment policy.

### Deployment topology

The web application is built as a static Vite bundle. Vercel rewrites API paths to the serverless API handler and other paths to the frontend entry point. The API expects environment variables in Vercel's project settings. A local `.env` file is not uploaded by the build configuration and must remain untracked.

## Technology

| Technology | Responsibility |
| --- | --- |
| TypeScript | Shared language across API and web application. |
| Node.js | Server and build runtime. |
| npm workspaces | Monorepo package management. |
| React | Browser user interface. |
| Vite | Frontend development server and static production bundle. |
| Express | HTTP routing and middleware. |
| Zod | Environment and request validation. |
| Prisma | Schema, migrations, and relational data access. |
| PostgreSQL | Transactional persistence and full text search. |
| pgvector | Embedding storage and vector distance operations. |
| Neon | Hosted PostgreSQL and optional managed authentication. |
| Gemini | Document embedding generation. |
| Groq | Grounded answer generation. |
| Cohere | Optional document reranking adapter. |
| Vercel | Configured frontend and serverless deployment target. |

Pin and review dependency versions through the lockfile. Provider model names and APIs can change; check each provider's current official documentation before upgrading integrations.

## Repository layout

```text
.
├── api/                     Express API source and serverless entry point
├── apps/
│   └── web/                 React and Vite frontend
├── docs/                    API, architecture and database notes
├── packages/
│   └── shared/              Shared TypeScript contracts
├── prisma/
│   ├── migrations/          Ordered database migrations
│   └── schema.prisma        Prisma schema
├── .env.example             Empty local variable template
├── .gitignore               Excludes local secrets and generated output
├── DEPLOYMENT.md            Deployment notes
├── DEVELOPMENT.md           Development workflow
├── DEVELOPMENT_PROGRESS.md  Phase status and verification record
├── package.json             Workspace scripts and dependencies
├── package-lock.json        Resolved npm dependency graph
└── vercel.json              Vercel build and routing configuration
```

### API source areas

The API is divided into route modules, authentication helpers, database utilities, provider integrations, document ingestion, retrieval and evaluation logic. Read the source before extending a route; this document describes the current implementation and may lag a future change.

### Frontend source areas

The web application contains the public landing page, authentication context, protected workspace shell, document library, chat, search, evaluation, activity and settings views. API calls use same-origin `/api` endpoints in production.

## Requirements

- Node.js compatible with the `engines` declaration in `package.json`.
- npm compatible with the checked-in lockfile.
- A Neon PostgreSQL database with pgvector available.
- A Gemini API key for embedding generation.
- A Groq API key for answer generation.
- Neon Managed Auth configuration for authenticated end-to-end use.
- A Cohere key only when optional reranking is enabled.
- Vercel and GitHub accounts for external publication.

Check the current Node.js release policy and provider API requirements before setting up a new environment. Use a supported LTS runtime where possible.

## Local setup

### 1. Obtain the source

Clone the Git repository after a remote has been configured, or use the provided working directory. This current workspace does not contain `.git` metadata, so `git pull` and `git push` cannot operate from this directory until a valid repository checkout is available.

### 2. Install packages

```powershell
npm install
```

The root package uses npm workspaces. Run installation from the repository root so packages are linked consistently and the root lockfile is used.

### 3. Create local environment

```powershell
Copy-Item .env.example .env
```

Fill `.env` on your own machine with credentials from each provider dashboard. Keep all private keys server-side. Do not paste secret values into source files, issue descriptions, screenshots, or frontend variables.

### 4. Generate Prisma Client

```powershell
npm run db:generate
```

The generated client is a build artifact. It is not a hand-edited application source file.

### 5. Apply database migrations

For local development against the configured database, use the migration command documented in `DEVELOPMENT.md`. For a production database, use `npm run db:deploy` after reviewing the migration files and confirming the target database.

Never use a development migration command against production. Back up production data before schema changes that could drop or rewrite data.

### 6. Start the application

```powershell
npm run dev
```

The root script starts the API and web development server. Read the package scripts for their exact ports and process behavior.

### 7. Open the local app

Use the frontend URL printed by the Vite development server. The development proxy forwards `/api` requests to the API server.

## Environment variables

The root `.env.example` documents names with empty placeholders. The real `.env` file is ignored by Git. The API loads environment values and validates them with Zod before starting. Vite reads its public environment configuration from the repository root.

| Variable | Purpose | Secret? | Required when |
| --- | --- | --- | --- |
| `NODE_ENV` | Runtime mode such as development or production. | No | Always set by runtime. |
| `API_PORT` | Local API listener port. | No | Local API process. |
| `WEB_ORIGIN` | Allowed browser origin for API CORS. | No | API is cross-origin. |
| `DATABASE_URL` | Pooled PostgreSQL connection for application queries. | Yes | API database access. |
| `DIRECT_URL` | Direct PostgreSQL connection for migrations. | Yes | Prisma migration operations. |
| `GEMINI_API_KEY` | Gemini embedding provider credential. | Yes | Document indexing and embedding checks. |
| `GROQ_API_KEY` | Groq answer provider credential. | Yes | Grounded chat. |
| `GROQ_MODEL` | Groq model identifier. | No | Optional override of configured default. |
| `NEON_AUTH_BASE_URL` | Server-side Neon Auth issuer/JWKS base URL. | No | Authenticated API use. |
| `VITE_NEON_AUTH_URL` | Public Neon Auth client endpoint. | No | Browser sign-in. |
| `COHERE_API_KEY` | Cohere reranking credential. | Yes | Cohere reranking enabled. |
| `RERANKER_PROVIDER` | Optional reranker selector; `cohere` enables the adapter. | No | Reranking is enabled. |
| `COHERE_RERANK_MODEL` | Cohere reranking model identifier. | No | Cohere reranking is enabled. |
| `CHUNK_SIZE` | Target chunk size in characters. | No | Optional ingestion override. |
| `CHUNK_OVERLAP` | Target overlap in characters. | No | Optional ingestion override. |
| `UPLOAD_MAX_BYTES` | Maximum upload bytes accepted by the API. | No | Optional upload limit override. |

### Local versus production configuration

- Local development reads the ignored root `.env` file.
- Vercel production and preview environments each have independent variable settings.
- Set the production database URL and direct migration URL only in the intended Vercel environment.
- Set public browser URLs only for values intended to be visible in the built JavaScript.
- `VITE_` values are embedded in client assets. Never place private provider credentials in them.
- Do not commit `.env`, shell history exports, provider key files or copied dashboard values.
- Rotate a credential if it is exposed in a public or shared channel.

### Environment template policy

`.env.example` should contain variable names and empty values only. It must not contain real credentials, realistic token examples or values copied from a developer machine. If a variable is optional, leave its placeholder empty and describe its behavior in documentation.

## Run and build

Common root commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local API and frontend development processes. |
| `npm run build` | Build API and frontend for production. |
| `npm run lint` | Run configured lint checks. |
| `npm run typecheck` | Check TypeScript types across workspaces. |
| `npm test` | Run configured automated tests. |
| `npm run db:generate` | Generate Prisma Client. |
| `npm run db:migrate` | Run the development migration workflow. |
| `npm run db:deploy` | Apply committed migrations to the configured deployment database. |
| `npm run check:integrations` | Check configured database and model integrations. |

Use `npm run build` before deployment. A successful build confirms compilation and bundling; it does not prove that external accounts, authentication, database permissions, or production variables are correct.

## Data model

The Prisma schema is the authoritative source for entity fields and relations. The database also contains Prisma's migration metadata table. The core entities are:

| Entity | Purpose |
| --- | --- |
| `User` | Application user identity associated with authentication. |
| `Workspace` | Tenant boundary for a team's documents and conversations. |
| `WorkspaceMembership` | User-to-workspace membership and role. |
| `Document` | File metadata, processing state and stored bytes. |
| `DocumentChunk` | Extracted text segments and embedding vectors. |
| `Conversation` | Workspace conversation container. |
| `Message` | User and assistant turns in a conversation. |
| `Citation` | Link between an answer and a supporting chunk. |
| `RetrievalRecord` | Query and result information used for retrieval inspection. |
| `EvaluationDataset` | Named evaluation collection in a workspace. |
| `EvaluationItem` | Question and expected answer/document references. |
| `EvaluationRun` | Recorded metrics for a dataset execution. |
| `ActivityLog` | Workspace events for the activity view. |

### Relationships

- A workspace has members, documents, conversations, datasets, retrieval records and activity entries.
- A user can be a member of multiple workspaces.
- A document belongs to one workspace and can have many chunks.
- A conversation belongs to one workspace and contains ordered messages.
- An assistant message can have citations to document chunks.
- An evaluation dataset contains evaluation items and can have multiple runs.
- A chunk belongs to a document and carries workspace scoping through that document.
- Foreign key cascades are defined in `prisma/schema.prisma`; inspect them before changing deletion behavior.

### Database capabilities

- PostgreSQL stores relational records and source file bytes.
- `BYTEA` holds uploaded content under the current storage design.
- pgvector stores 768 dimensional embedding values.
- An HNSW cosine index supports nearest neighbor lookup.
- A GIN index supports full text search over chunk text.
- Migrations are ordered under `prisma/migrations`.
- Pooled `DATABASE_URL` is intended for runtime queries.
- `DIRECT_URL` is intended for migration connectivity.

### Tenant isolation

Workspace membership is checked in API handlers before workspace data is read or changed. Queries include the authorized workspace identifier. This is application-level authorization; PostgreSQL row-level security is not configured. Every new route that accepts a workspace identifier must repeat the authorization check and scope all related queries accordingly.

## Document ingestion

### Accepted content

- PDF files are parsed for embedded text.
- DOCX files are parsed for document text.
- UTF-8 plain text is decoded directly.
- Unsupported file types are rejected by validation.
- Empty or unusable extracted content cannot produce searchable chunks.
- Scanned PDF pages require OCR, which is not implemented.

### Upload and storage

The API applies file size and MIME/type validation. The documented default upload limit is 2 MiB and the configured hard maximum is 4 MiB. File bytes are stored in PostgreSQL as `BYTEA` with a `postgres-bytea` storage marker. A future object storage backend could reduce database size, but would need access control and lifecycle handling.

Vercel serverless request body limits and function duration can constrain uploads and synchronous indexing. Validate current platform limits before raising the upload size or sending large collections through a single request.

### Extraction and chunking

PDF parsing is capped at 500 pages in the parser configuration. DOCX page positions are not retained. Plain text uses UTF-8 decoding. The chunker uses a default target near 1,200 characters and overlap near 160 characters; values can be overridden by environment configuration.

Chunk boundaries are adjusted to a nearby newline, sentence punctuation or whitespace after the chunk has progressed beyond roughly 55 percent of its target. This favors readable context while keeping the chunker bounded and predictable. It is character based, not token based.

### Embedding generation

The Gemini adapter uses model `gemini-embedding-001` with 768 output dimensions. Requests are batched up to 64 chunks. Failed requests are retried up to three times according to provider integration logic. The resulting vector is stored with its chunk and used for cosine distance retrieval.

An embedding model or dimension change requires a deliberate migration and reindexing strategy. Existing vectors cannot be compared meaningfully with a different embedding space.

### Ingestion lifecycle

```mermaid
flowchart TD
  Upload[Upload request] --> Validate[Validate member, type and bytes]
  Validate --> Store[Persist document and source bytes]
  Store --> Extract[Extract PDF, DOCX or text]
  Extract --> Split[Create overlapping chunks]
  Split --> Embed[Request Gemini embeddings]
  Embed --> Index[Persist chunks and vectors]
  Index --> Ready[Mark document ready]
  Validate -->|rejected| Failed[Return validation error]
  Extract -->|error| Failed
  Embed -->|error| Failed
```

Document processing may be synchronous in the API request path. If scale or file size grows, move extraction and embedding into a durable background job system with retry and idempotency controls.

## Retrieval and answer generation

### Semantic retrieval

The query is embedded with the same Gemini embedding model and dimensions as document chunks. PostgreSQL pgvector orders candidate chunks by cosine distance. The retrieval code caps the semantic candidate set at `min(topK * 3, 90)` before fusion.

### Keyword retrieval

The query is transformed for PostgreSQL full text search. The GIN index supports candidate selection. Keyword ranking can find exact names and phrases that a semantic embedding might place farther away.

### Hybrid retrieval

The semantic and full text candidate lists are combined. Results are associated with their source document and workspace. The endpoint can apply document filters and records retrieval information for later inspection.

```mermaid
flowchart LR
  Query[Question or search query] --> Embed[Gemini query embedding]
  Query --> Lexical[PostgreSQL full text search]
  Embed --> Vector[pgvector cosine candidates]
  Vector --> Fuse[Reciprocal Rank Fusion]
  Lexical --> Fuse
  Fuse --> Optional[Optional Cohere rerank]
  Optional --> Context[Bounded evidence passages]
```

### Reciprocal Rank Fusion

RRF combines rank positions rather than raw scores. For a chunk `d` and ranked result lists `L`, the score is:

```text
RRF(d) = Σ 1 / (k + rank_L(d))
```

The implementation uses `k = 60` by default. A chunk appearing near the top of both lists receives a larger fused score. RRF helps combine rankings whose raw score scales differ.

### Optional Cohere reranking

The adapter calls Cohere's v2 rerank endpoint when `RERANKER_PROVIDER=cohere` and a key is present. It uses the configured model, defaulting to `rerank-v3.5`, and limits candidates to `min(topK * 3, 60)`. The provider call has a timeout. On provider error, retrieval falls back to the fused ranking.

Reranking is disabled by default. No Cohere key is configured in the documented baseline, and no paid inference should be assumed. Review current provider pricing, retention terms and model availability before enabling it.

### Grounded answer generation

The chat service asks Groq to return a structured answer and citation identifiers using retrieved passages as evidence. The API accepts citation identifiers only when they match the supplied retrieved chunks. It does not treat arbitrary model-generated URLs or document identifiers as valid citations.

The model is instructed to avoid unsupported claims. If retrieval returns no passages, the answer follows the insufficient-evidence path. If passages exist but no citation survives verification, the response communicates uncertainty instead of presenting unsupported source claims as verified.

Prior turns are stored but are not currently sent to the answer model as conversational context. Chat requests are not streamed.

### Citation checks

Each proposed citation is checked against retrieved evidence and the claim it is intended to support. Persisted citations point to chunk records. Citation verification is a practical guardrail, not a formal proof of truth. The reader should open the source passage and judge whether it supports the statement.

### Corrective retrieval

Corrective retrieval runs when there are no passages, no citations, or no citation that passes verification. The retry increases retrieval depth to at least 12 and caps the larger candidate request at 20. A second answer draft is generated only when the corrective pass adds new passage IDs. This limits repeated generation when the evidence set did not change.

```mermaid
sequenceDiagram
  participant U as User
  participant A as API
  participant R as Retrieval
  participant G as Groq
  participant D as Database
  U->>A: Ask question
  A->>R: Hybrid retrieve
  R-->>A: Ranked evidence
  A->>G: Draft grounded JSON
  G-->>A: Answer and citation IDs
  A->>A: Validate IDs and claims
  alt Evidence insufficient
    A->>R: Corrective retrieval
    R-->>A: Expanded evidence
    A->>G: Redraft if new evidence exists
    G-->>A: Revised response
  end
  A->>D: Persist messages, citations and retrieval
  A-->>U: Return answer and evidence
```

### RAG flow chart

```mermaid
flowchart TD
  Ask[User question] --> Retrieve[Hybrid retrieval]
  Retrieve --> Found{Passages found?}
  Found -->|No| Correct[Broaden retrieval]
  Found -->|Yes| Draft[Groq grounded draft]
  Correct --> Draft
  Draft --> Cite{Verified citation?}
  Cite -->|Yes| Save[Persist answer and references]
  Cite -->|No| Expand[Try corrective evidence]
  Expand --> New{New passage IDs?}
  New -->|Yes| Redraft[Generate revised answer]
  New -->|No| Save
  Redraft --> Save
  Save --> Return[Return answer to client]
```

## HTTP API

### Conventions

- API routes are mounted under `/api` in the deployed Vercel rewrite configuration.
- Protected routes require a valid bearer token and workspace membership.
- Request bodies are validated; malformed input returns a client error.
- Workspace identifiers are part of the route and must be accessible to the caller.
- Error responses avoid exposing stack traces in production mode.
- The exact schemas are defined in route source and shared contracts.
- Examples below use illustrative identifiers, not real credentials.

### Health

#### `GET /api/health`

Returns process health for a lightweight deployment check. It does not prove that model credentials work or that every database query is healthy.

Example response:

```json
{
  "status": "ok"
}
```

### Workspaces

#### `GET /api/workspaces`

Lists workspaces visible to the authenticated user and their membership information.

#### `POST /api/workspaces`

Creates a workspace for the authenticated user.

Example request:

```json
{
  "name": "Research"
}
```

#### `PATCH /api/workspaces/:workspaceId`

Renames a workspace when the caller has the required workspace role.

Example request:

```json
{
  "name": "Research archive"
}
```

#### `GET /api/workspaces/:workspaceId/activity`

Returns recent activity entries for a workspace the caller can access.

#### `GET /api/workspaces/:workspaceId/overview`

Returns workspace summary data for the overview dashboard.

### Workspace members

#### `GET /api/workspaces/:workspaceId/members`

Lists workspace memberships and associated user summaries.

#### `POST /api/workspaces/:workspaceId/members`

Adds a user to a workspace using the accepted user identifier and role fields. The route enforces the caller's workspace management permission.

#### `DELETE /api/workspaces/:workspaceId/members/:userId`

Removes a member according to workspace role rules. The route prevents unauthorized removal.

### Documents

#### `GET /api/workspaces/:workspaceId/documents`

Lists documents in the workspace, including processing state and display metadata.

#### `POST /api/workspaces/:workspaceId/documents`

Uploads a PDF, DOCX or UTF-8 text document using multipart form data. The file is validated, extracted, chunked, embedded and stored. Successful processing can take longer than ordinary JSON requests because indexing calls an external provider.

#### `GET /api/workspaces/:workspaceId/documents/:documentId`

Returns metadata and processing information for one workspace document.

#### `GET /api/workspaces/:workspaceId/documents/:documentId/file`

Returns the stored source file for an authorized workspace member.

#### `POST /api/workspaces/:workspaceId/documents/:documentId/retry`

Retries document processing for an eligible failed document.

#### `DELETE /api/workspaces/:workspaceId/documents/:documentId`

Deletes a document and its dependent chunks according to database cascade configuration.

### Search

#### `POST /api/workspaces/:workspaceId/search`

Runs hybrid retrieval for the supplied query and optional filters. The path is mounted directly beneath the workspace route; it does not include an additional `/rag` segment.

Example request:

```json
{
  "query": "What does the policy say about retention?",
  "topK": 5
}
```

The response contains ranked evidence and relevant source metadata. Exact response fields are defined by the route contract.

### Conversations and chat

#### `GET /api/workspaces/:workspaceId/conversations`

Lists conversations visible within the workspace.

#### `POST /api/workspaces/:workspaceId/conversations`

Creates a conversation in the authorized workspace.

#### `GET /api/workspaces/:workspaceId/conversations/:conversationId`

Returns a conversation and its persisted messages when the conversation belongs to the requested workspace.

#### `POST /api/workspaces/:workspaceId/chat`

Submits a question, performs retrieval and generates a grounded answer. The path is mounted directly under the workspace route.

Example request:

```json
{
  "question": "Summarize the retention period.",
  "conversationId": "00000000-0000-4000-8000-000000000001"
}
```

The response includes the answer and validated citation data. Provider failures are returned as service errors without private keys or stack traces.

### Evaluation

#### `GET /api/workspaces/:workspaceId/evaluations/datasets`

Lists evaluation datasets for an authorized workspace.

#### `POST /api/workspaces/:workspaceId/evaluations/datasets`

Creates a dataset and its supplied items. Each item can include a question, expected answer and expected document identifiers.

#### `POST /api/workspaces/:workspaceId/evaluations/datasets/:datasetId/run`

Runs the selected dataset and persists metric results. A run is limited to at most ten items by the current service implementation.

### Error handling

Clients should handle common classes of failure:

- `400` for malformed fields or invalid file input.
- `401` for missing or invalid authentication.
- `403` for a valid identity without workspace permission.
- `404` for missing or out-of-scope resources.
- `413` for content beyond the upload limit.
- `429` when rate limiting applies.
- `500` or `503` for unexpected server or provider availability failures.

Check the route implementation for the exact status used by each error case. Do not build client behavior around an unverified message string.

### Route inventory

| Method | Path |
| --- | --- |
| GET | `/api/health` |
| GET, POST | `/api/workspaces` |
| PATCH | `/api/workspaces/:workspaceId` |
| GET | `/api/workspaces/:workspaceId/activity` |
| GET | `/api/workspaces/:workspaceId/overview` |
| GET, POST | `/api/workspaces/:workspaceId/members` |
| DELETE | `/api/workspaces/:workspaceId/members/:userId` |
| GET, POST | `/api/workspaces/:workspaceId/documents` |
| GET | `/api/workspaces/:workspaceId/documents/:documentId` |
| GET | `/api/workspaces/:workspaceId/documents/:documentId/file` |
| POST | `/api/workspaces/:workspaceId/documents/:documentId/retry` |
| DELETE | `/api/workspaces/:workspaceId/documents/:documentId` |
| POST | `/api/workspaces/:workspaceId/search` |
| GET, POST | `/api/workspaces/:workspaceId/conversations` |
| GET | `/api/workspaces/:workspaceId/conversations/:conversationId` |
| POST | `/api/workspaces/:workspaceId/chat` |
| GET, POST | `/api/workspaces/:workspaceId/evaluations/datasets` |
| POST | `/api/workspaces/:workspaceId/evaluations/datasets/:datasetId/run` |

## Evaluation metrics

Evaluation datasets can compare generated results to expected documents and answers. The current service supports a maximum of ten items in one run.

### Recall at five

Recall@5 is the fraction of relevant expected documents found among the top five retrieved results. It measures coverage of known relevant documents.

### Precision at five

Precision@5 is the fraction of the top five retrieved results that are relevant according to the expected document set. It measures ranking concentration.

### Mean reciprocal rank

MRR is the mean reciprocal of the rank of the first relevant result. If the first relevant result is rank one, that item's reciprocal rank is one.

### Normalized discounted cumulative gain

nDCG@5 rewards relevant documents that appear near the top of the ranked list and normalizes by the ideal ordering for that item.

### Citation faithfulness

Faithfulness summarizes whether citations in generated answers pass the service's evidence support checks. It is an automated proxy and does not establish factual correctness in general.

### Token-set F1

Answer F1 compares normalized token sets between generated and expected answers. It does not account for semantic equivalence, factual nuance, or word order.

### Evaluation caveat

The current evaluation UI creates items without expected document IDs. Retrieval metrics can therefore be null or unavailable for those UI-created examples. Use the API with explicit expected document references when testing retrieval metrics.

## Security

### Secrets

- Keep provider keys in server environment variables.
- Keep `.env` out of version control.
- `.env.example` contains empty values only.
- Never prefix secret credentials with `VITE_`.
- Use separate development, preview and production credentials where supported.
- Rotate credentials that were exposed beyond the intended private environment.
- Avoid logging request authorization headers or provider keys.

### Authentication and authorization

Neon Auth tokens are verified server-side using issuer/JWKS configuration. Protected routes check workspace membership. Authentication is not operational until Neon Managed Better Auth is enabled and the appropriate URLs are set in both local and hosted environments.

### API hardening

- Zod validates environment and request data.
- Helmet configures common HTTP security headers.
- Rate limiting is configured at 120 requests per minute for the relevant API surface.
- JSON request bodies are limited to 1 MiB.
- Multipart file size has its own upload limit.
- Production error handling avoids returning internal stack traces.
- SQL used for vector search is parameterized.
- Database connection strings require TLS through the provider URL configuration.

### Data handling

Uploaded files and extracted passages are stored in the configured database. Prompts and selected passages are sent to Gemini for embeddings and to Groq for answer generation. If Cohere reranking is enabled, candidate passages are also sent to Cohere. Review provider terms and organizational data handling requirements before using sensitive documents.

### Isolation limits

Workspace isolation is enforced in application route logic. PostgreSQL row-level security policies are not configured. Review every data access path when adding functionality, including background jobs, file downloads, retry routes and evaluation endpoints.

### Operational security review

The current dependency audit reports outstanding advisories. Production-only audit found eight findings, including high severity items; the full audit found eleven. Some suggested upgrades span major versions. Review dependency advisories and compatibility before production launch. A passing build is not a substitute for a clean security review.

## Testing and verification

Run the repository checks from its root:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

The recorded verification state is:

| Check | Recorded result | Coverage or caveat |
| --- | --- | --- |
| Lint | Passed | ESLint emits a non-blocking Node module type warning. |
| Typecheck | Passed | Checks configured TypeScript packages. |
| Tests | Passed | One API health test; no frontend test files exist yet. |
| Production build | Passed | Vite reports a large chunk warning and a Zod annotation warning. |
| Database migration | Passed | Latest ingestion/retrieval migration applied to the configured Neon database. |
| Neon integration | Passed | Connection and pgvector/schema checks succeeded. |
| Gemini integration | Passed | Embedding returned 768 dimensions; generation connectivity was checked. |
| Groq authentication | Passed | Credential authenticated and configured model was listed; no paid completion was generated during that check. |
| Cohere inference | Not run | Adapter disabled and no key configured. |
| Authenticated browser flow | Not verified | Requires Neon Managed Better Auth activation and configuration. |
| Vercel production deployment | Not completed | Invalid CLI token and production variables unavailable. |

Re-run these checks after code or dependency changes. Do not describe the integration checks as full end-to-end testing: they verify provider connectivity and database setup, not every UI and authorization path.

## Vercel deployment

### Current readiness

`vercel.json` configures the root build command, frontend output directory, API function file inclusion and rewrites. The local CLI is installed, but the current token failed `vercel whoami`. There is no Git repository metadata or configured Git remote in this workspace. No deployment or push has occurred.

### Before publishing

1. Create or open the intended GitHub repository and place this project in a valid checkout.
2. Review the pending source changes and ensure no `.env` file is staged.
3. Resolve or explicitly accept the current production dependency audit findings after compatibility review.
4. Enable Neon Managed Better Auth and configure its application URLs.
5. Create a Vercel project connected to the intended Git repository.
6. Set production and preview environment variables in Vercel project settings.
7. Set the correct web origin and auth URLs for each deployment environment.
8. Confirm production database and direct migration URLs target the intended Neon project.
9. Apply reviewed Prisma migrations to the deployment database.
10. Trigger a preview deployment and validate login, workspace isolation, upload, search and chat.
11. Promote or deploy to production only after preview validation and security review.

### Environment setup in Vercel

Set the backend secrets in Vercel's project environment configuration. Do not place secrets in `vercel.json`, GitHub workflow YAML, frontend source or build arguments. Public variables beginning with `VITE_` are bundled and should contain only public endpoints.

Preview and Production environments should be configured separately. Use a non-production database for preview if possible. Verify the exact variable names against `.env.example` and server Zod schema.

### Deployment flow

```mermaid
flowchart LR
  Commit[Reviewed source commit] --> Git[GitHub repository]
  Git --> Vercel[Vercel build]
  Vercel --> Static[Static frontend output]
  Vercel --> Function[Serverless API function]
  Function --> Neon[(Neon PostgreSQL)]
  Function --> Providers[Gemini and Groq APIs]
  Function -. optional .-> Rerank[Cohere reranking]
```

### Vercel route behavior

The configuration serves the built frontend and routes `/api/*` to the serverless API entry. Other paths are rewritten to the frontend entry to support client-side routes. Confirm rewrites and function bundling in a preview build before enabling production traffic.

### Serverless constraints

- Request body limits can constrain multipart uploads.
- Synchronous extraction and embedding may exceed serverless execution duration for larger documents.
- Warm instances are not guaranteed, so the API must not rely on process memory for durable state.
- PostgreSQL connection pooling is important under serverless concurrency.
- Background processing would require a durable queue and worker platform or an equivalent managed service.

## Git publication

The requested push cannot be completed from this workspace until a Git repository and remote are available. The local directory currently has no `.git` metadata, and GitHub CLI is not installed. Once the project is checked out with a remote, review `git status`, confirm `.env` is ignored, inspect the diff, commit the intended changes and push to the authorized branch.

Never commit credentials, `.env`, database dumps, generated secrets, or a `.vercel` directory containing account state. A successful push should be followed by a Vercel preview build and review.

## Troubleshooting

### API fails during startup

- Check that required environment values are present in root `.env`.
- Read Zod validation errors and set missing values with the correct format.
- Confirm the Node.js runtime satisfies `package.json` requirements.
- Ensure the configured API port is not already occupied.
- Do not print credential values when debugging; report variable names only.

### Database connection fails

- Confirm `DATABASE_URL` is the Neon pooled connection URL and includes TLS settings.
- Confirm the Neon project is active and reachable from the current network.
- Check that the database user has required schema permissions.
- Use `DIRECT_URL` for migration connectivity where configured.
- Regenerate Prisma Client after schema changes.
- Verify migrations are applied before running routes that depend on new tables.

### pgvector extension or query fails

- Confirm pgvector is enabled in the selected database.
- Confirm the migration that creates vector columns and indexes was applied.
- Ensure embedding vector dimensions match the schema dimension.
- Inspect SQL parameter types if changing raw vector queries.

### Sign in does not work

- Confirm Neon Managed Better Auth is enabled for the correct Neon project.
- Check that `NEON_AUTH_BASE_URL` matches the server-side auth issuer configuration.
- Check that `VITE_NEON_AUTH_URL` points to the client auth endpoint.
- Verify the deployed site URL is registered with the auth provider.
- Confirm token issuer and JWKS are reachable from the API runtime.
- Never debug auth by sharing bearer tokens in chat or logs.

### Upload is rejected

- Confirm the file type is PDF, DOCX or UTF-8 text.
- Check that the file is within the configured byte limit.
- Try a text-based PDF if the source file is scanned; OCR is not implemented.
- Check server logs for parser errors without logging source document content.
- Consider Vercel request size and execution time limits for hosted uploads.

### Document remains failed or processing

- Inspect document processing state and recent activity.
- Check Gemini credential availability and provider quota.
- Use the retry endpoint for eligible failed documents.
- Confirm migration state and database write permissions.
- Avoid repeated retries if provider configuration is still invalid.

### Search returns no useful passages

- Confirm the document finished indexing and has chunks.
- Try exact terms as well as a natural language query.
- Check workspace and document filters.
- Confirm query embedding generation succeeds.
- Inspect retrieval records and source passage content.
- Reindex documents after changing embedding model or dimensions.

### Chat answer has no citation

- Check whether retrieval returned any passages.
- Inspect whether a citation identifier matched a retrieved chunk.
- Review the source passage and claim verification result.
- Broader corrective retrieval may run when evidence is insufficient.
- A cautious uncertainty response can be the expected outcome for unsupported questions.

### Cohere reranking does not run

- Confirm `RERANKER_PROVIDER=cohere` is set in the API environment.
- Confirm `COHERE_API_KEY` is configured server-side.
- Check the configured model against current Cohere documentation.
- Review timeout and provider errors in safe server logs.
- Retrieval falls back to the fused candidate ranking if reranking fails.

### Vercel build or route fails

- Reproduce with `npm run build` from the root.
- Confirm Vercel uses the repository root as project root.
- Confirm the build command and output directory match `vercel.json`.
- Check that the API function output is included in the deployment bundle.
- Set environment variables in Vercel project settings, not in source.
- Use a preview deployment to inspect function logs before production.

### Git push fails

- Confirm the current directory is a Git checkout with `git status`.
- Confirm a remote exists with `git remote -v`.
- Authenticate to the intended GitHub account.
- Confirm the target branch and repository permissions.
- Check that `.env` is ignored and no secret files are staged.

## Known limitations

- Neon Managed Better Auth is not enabled in this environment.
- No live production deployment has been created.
- No Git remote is configured in this working directory.
- The dependency audit has outstanding production and development advisories.
- The frontend test suite currently has no test files.
- The API test suite currently checks health only.
- There is no OCR for scanned PDFs.
- DOCX page-level citation coordinates are not available.
- Upload processing is synchronous and serverless limits may constrain larger files.
- Chat prompts do not contain previous conversation turns.
- Chat does not stream tokens.
- Evaluation UI omits expected document IDs at creation time.
- Workspace isolation is application enforced rather than database row-level security.
- The frontend production bundle emits a large chunk advisory.
- Cohere reranking has not been exercised against live inference.
- Provider calls may incur cost and send selected text outside the database boundary.

## Future work

- Add authenticated API integration tests for workspace boundaries.
- Add frontend component and browser-level tests.
- Add an end-to-end test for upload through cited chat.
- Enable and verify Neon Managed Better Auth in preview.
- Add expected document identifiers to evaluation UI inputs.
- Add OCR through an explicitly selected provider or self-hosted tool.
- Move document processing to a durable queue for large uploads.
- Consider object storage for large original files.
- Add pagination for long document and activity lists.
- Add streaming answer delivery with cancellation support.
- Add conversational context controls and token budgeting.
- Add prompt injection defenses and adversarial document tests.
- Add retention and deletion policies for user data and provider requests.
- Review PostgreSQL row-level security as defense in depth.
- Resolve dependency advisories and re-run the production audit.
- Split frontend bundles and lazy-load evaluation or settings views.
- Add CI automation for lint, typecheck, tests and build.
- Add preview deployment checks for database migration compatibility.
- Add observability for provider latency, retries and token usage without logging content.
- Add formal backup and restore runbooks.

## Contribution workflow

Contributions should preserve workspace isolation, keep credentials out of source and include tests for new behavior. Before opening a change:

1. Read the relevant architecture and route documentation.
2. Make the smallest coherent change that solves the issue.
3. Update shared contracts when API request or response types change.
4. Add or update database migrations for schema changes.
5. Run lint, typecheck, tests and production build.
6. Review the diff for accidental `.env` or generated files.
7. Update this README and companion documentation when behavior changes.
8. Describe any provider cost, data flow or deployment implications.

Do not claim a feature is production ready solely because its code compiles. Include the verified environment and any external setup prerequisites.

## License

No license has been selected for this project. Until a license is added by the project owner, do not assume that public redistribution, modification or commercial use is granted.

## Related documentation

- [API details](docs/API.md)
- [Architecture notes](docs/ARCHITECTURE.md)
- [Database notes](docs/DATABASE.md)
- [Development workflow](DEVELOPMENT.md)
- [Deployment notes](DEPLOYMENT.md)
- [Phase status and verification](DEVELOPMENT_PROGRESS.md)

## Mermaid reference diagrams

The following diagrams describe individual behaviors in addition to the system, ingestion, RAG and deployment diagrams above. Keep these diagrams aligned with source behavior as routes and processing logic change.

### Authentication flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Neon Auth
  participant A as API
  participant J as JWKS endpoint
  B->>N: Sign in
  N-->>B: Signed access token
  B->>A: Request with bearer token
  A->>J: Load signing keys
  J-->>A: Public key set
  A->>A: Verify issuer, signature and claims
  A-->>B: Authorized response or auth error
```

### Workspace isolation

```mermaid
flowchart TD
  Request[Workspace request] --> Token[Verify caller token]
  Token --> Member[Check membership and role]
  Member --> Allowed{Authorized?}
  Allowed -->|No| Deny[Return forbidden or not found]
  Allowed -->|Yes| Scope[Add workspace ID to data query]
  Scope --> Data[(Workspace records)]
  Data --> Response[Return scoped data]
```

### Hybrid result fusion

```mermaid
flowchart TD
  Q[Query] --> S[Semantic result list]
  Q --> K[Keyword result list]
  S --> RankS[Convert semantic order to ranks]
  K --> RankK[Convert lexical order to ranks]
  RankS --> Sum[Sum reciprocal rank contributions]
  RankK --> Sum
  Sum --> Sort[Sort by fused score]
  Sort --> Result[Return top results]
```

### Reranking decision

```mermaid
flowchart TD
  Fused[Fused candidates] --> Enabled{Cohere enabled?}
  Enabled -->|No| Return[Keep fused order]
  Enabled -->|Yes| Call[Call Cohere v2 rerank]
  Call --> Success{Provider succeeded?}
  Success -->|Yes| Reorder[Use reranked order]
  Success -->|No| Return
  Reorder --> Done[Continue to answer context]
  Return --> Done
```

### Citation validation

```mermaid
flowchart TD
  Draft[Model answer and citation IDs] --> Retrieved[Build allowed retrieved ID set]
  Retrieved --> Match{Each ID belongs to retrieved set?}
  Match -->|No| Drop[Reject invalid reference]
  Match -->|Yes| Support[Check claim support against chunk]
  Support --> Verified{Supported?}
  Verified -->|No| Unverified[Mark citation unverified]
  Verified -->|Yes| Save[Persist verified citation]
  Drop --> Outcome[Build safe answer result]
  Unverified --> Outcome
  Save --> Outcome
```

### Evaluation lifecycle

```mermaid
sequenceDiagram
  participant U as Evaluator
  participant A as API
  participant R as Retrieval and chat services
  participant D as Database
  U->>A: Create evaluation dataset
  A->>D: Store items and expected references
  U->>A: Run dataset
  loop Up to ten items
    A->>R: Retrieve and generate answer
    R-->>A: Results and citations
    A->>A: Calculate supported metrics
  end
  A->>D: Store evaluation run
  A-->>U: Return run metrics
```

### Entity relationship overview

```mermaid
erDiagram
  USER ||--o{ WORKSPACE_MEMBERSHIP : joins
  WORKSPACE ||--o{ WORKSPACE_MEMBERSHIP : contains
  WORKSPACE ||--o{ DOCUMENT : owns
  DOCUMENT ||--o{ DOCUMENT_CHUNK : splits_into
  WORKSPACE ||--o{ CONVERSATION : contains
  CONVERSATION ||--o{ MESSAGE : includes
  MESSAGE ||--o{ CITATION : references
  DOCUMENT_CHUNK ||--o{ CITATION : supports
  WORKSPACE ||--o{ RETRIEVAL_RECORD : records
  WORKSPACE ||--o{ EVALUATION_DATASET : owns
  EVALUATION_DATASET ||--o{ EVALUATION_ITEM : contains
  EVALUATION_DATASET ||--o{ EVALUATION_RUN : executes
  WORKSPACE ||--o{ ACTIVITY_LOG : records
```

### API request lifecycle

```mermaid
sequenceDiagram
  participant C as Client
  participant M as Express middleware
  participant H as Route handler
  participant P as Prisma and SQL
  participant S as External service
  C->>M: HTTP request
  M->>M: Parse, limit and validate request
  M->>H: Authenticated request context
  H->>H: Authorize workspace membership
  H->>P: Scoped database operation
  opt Model-backed operation
    H->>S: Provider request
    S-->>H: Provider response
  end
  P-->>H: Persisted or selected data
  H-->>C: JSON or file response
```

### Database migration lifecycle

```mermaid
flowchart LR
  Schema[Edit Prisma schema] --> Review[Review schema diff]
  Review --> Migration[Create migration]
  Migration --> Local[Apply and validate locally]
  Local --> Build[Run checks and build]
  Build --> Backup[Confirm deployment backup]
  Backup --> Deploy[Apply committed migration]
  Deploy --> Verify[Verify production schema]
```

### Environment separation

```mermaid
flowchart TD
  Source[Repository source] --> Example[Empty .env.example]
  Source --> Ignore[.gitignore excludes .env]
  Local[Developer machine] --> LocalEnv[Root .env]
  LocalEnv --> LocalAPI[Local API]
  Dashboard[Vercel project settings] --> Preview[Preview environment values]
  Dashboard --> Production[Production environment values]
  Preview --> PreviewAPI[Preview function]
  Production --> ProdAPI[Production function]
  LocalEnv -. never commit .-> Source
```

### Provider data flow

```mermaid
flowchart LR
  File[Uploaded document text] --> EmbedRequest[Embedding request]
  EmbedRequest --> Gemini[Gemini]
  Query[Question] --> QueryEmbed[Query embedding]
  QueryEmbed --> Gemini
  Query --> Context[Selected passages]
  Context --> AnswerRequest[Grounded generation request]
  AnswerRequest --> Groq[Groq]
  Context -. if explicitly enabled .-> Cohere[Cohere rerank]
```

### Corrective retrieval decision

```mermaid
flowchart TD
  First[Initial passages and answer] --> Check{No passages, citations or verified claims?}
  Check -->|No| Keep[Keep initial result]
  Check -->|Yes| Broaden[Retrieve with larger top K]
  Broaden --> Compare[Compare passage IDs]
  Compare --> Added{New evidence added?}
  Added -->|No| Keep
  Added -->|Yes| Redraft[Generate another grounded draft]
  Redraft --> Verify[Validate revised citations]
  Verify --> Keep
```

### CI recommendation

```mermaid
flowchart LR
  PullRequest[Pull request] --> Install[Install locked dependencies]
  Install --> Lint[Lint]
  Lint --> Types[Typecheck]
  Types --> Tests[Automated tests]
  Tests --> Build[Production build]
  Build --> Preview[Optional preview deployment]
```

This CI diagram is a recommendation only. A repository CI workflow is not currently configured.

### User-visible product areas

```mermaid
flowchart TD
  SignIn[Authentication] --> Workspace[Workspace shell]
  Workspace --> Overview[Overview]
  Workspace --> Library[Document library]
  Workspace --> Chat[Grounded chat]
  Workspace --> Search[Hybrid search]
  Workspace --> Evaluation[Evaluation studio]
  Workspace --> Activity[Activity feed]
  Workspace --> Settings[Workspace and profile settings]
```

### Upload size boundary

```mermaid
flowchart TD
  Client[Selected file] --> API[API upload limit]
  API --> Vercel[Vercel request body and duration limits]
  Vercel --> Parser[Type-specific parser]
  Parser --> Store[(PostgreSQL BYTEA)]
  Parser --> Index[Chunk and embedding pipeline]
  API -->|Too large or unsupported| Error[Validation response]
```

## Documentation maintenance

Update this README when implementation behavior changes. Keep routes, provider names, environment variables and verification status grounded in source code and observed checks. If a capability is only a future idea, label it planned. Avoid copying secrets or private customer data into examples.

When changing the database, update the Prisma schema, migration, database notes and entity diagram together. When changing a provider, document what content is sent, the model identifier, failure behavior and required environment names.

When changing deployment configuration, verify the Vercel function route, frontend output directory and environment names in a preview deployment before declaring the application deployed.

## Operational behavior reference

### Workspace authorization expectations

| Operation | Access expectation | Data scope |
| --- | --- | --- |
| List workspaces | Authenticated user | Memberships belonging to the caller |
| Create workspace | Authenticated user | New workspace and owner membership |
| Rename workspace | Workspace manager | Requested workspace only |
| Read overview | Workspace member | Requested workspace only |
| Read activity | Workspace member | Activity records for requested workspace |
| List members | Workspace member | Memberships in requested workspace |
| Add member | Workspace manager | Membership target is requested workspace |
| Remove member | Workspace manager | Membership target is requested workspace |
| List documents | Workspace member | Documents in requested workspace |
| Upload document | Workspace member | Document assigned to requested workspace |
| Read document metadata | Workspace member | Document must belong to requested workspace |
| Download file | Workspace member | File bytes must belong to requested workspace |
| Retry processing | Workspace member | Retry target must belong to requested workspace |
| Delete document | Workspace manager or permitted role | Delete only scoped document and dependents |
| Search | Workspace member | Search candidates restricted to requested workspace |
| Create conversation | Workspace member | Conversation belongs to requested workspace |
| Read conversation | Workspace member | Conversation must belong to requested workspace |
| Send chat message | Workspace member | Retrieval and persistence scoped to workspace |
| Create evaluation set | Workspace member | Dataset belongs to requested workspace |
| Run evaluation | Workspace member | Dataset and source documents are workspace scoped |

Treat this matrix as a review guide, not a substitute for route code. Confirm role semantics in the API before changing access rules.

### Ingestion state expectations

| Stage | Expected observable result | Recovery direction |
| --- | --- | --- |
| Request validation | Invalid file is rejected before indexing | Correct file type or size |
| Initial record | Document metadata is persisted | Check database permission if missing |
| Text extraction | Extracted content is available to chunker | Inspect parser support and file integrity |
| Chunk creation | One or more text segments are produced | Confirm source contains extractable text |
| Embedding request | Embedding vectors match the selected model | Check provider key, quota and network |
| Chunk persistence | Chunks are linked to the parent document | Inspect migration state and transaction errors |
| Ready state | Document can appear in retrieval results | Verify vector and text search paths |
| Failed state | Failure can be shown in the library | Correct provider or parser issue before retry |
| Retry request | Eligible failed document is processed again | Confirm authorization and retry eligibility |
| Delete request | Parent and dependent records are removed | Confirm cascade expectations and audit needs |

### Retrieval diagnostics

- Confirm a document's processing state is ready before measuring search quality.
- Inspect chunk text to make sure extraction did not produce headers only.
- Check chunk overlap when a useful sentence is split between adjacent passages.
- Compare lexical results for exact names and identifiers.
- Compare semantic results for paraphrases and broad conceptual questions.
- Record top K and filters when reporting a search result.
- Use retrieval records to examine which passages were considered.
- Check whether a filter accidentally excluded the expected document.
- Compare fused ranks before enabling a reranker.
- Track answer citations back to the original stored document.
- Rebuild embeddings after changing the embedding model.
- Do not mix vectors with incompatible dimensions in one index.
- Keep a known-question dataset for regression checks.
- Review both false positives and missed relevant passages.
- Adjust chunking only after inspecting source extraction and ranking behavior.

### Provider operation notes

- Provider calls require outbound network access from the API runtime.
- Provider credentials belong to server runtime configuration.
- Handle rate limits with bounded retries and backoff.
- Avoid retrying permanent authentication or malformed-request errors.
- Set request timeouts so a provider stall cannot occupy a function indefinitely.
- Record provider status and latency without recording private prompt content.
- Track usage through provider dashboards and budget controls.
- Model availability can differ by provider account and region.
- Test model identifiers in a non-production environment before changing defaults.
- Avoid sending whole source files when a selected passage is sufficient.
- Keep provider-specific response parsing behind adapter boundaries.
- Treat provider output as untrusted input that requires validation.

### Frontend behavior notes

- The landing page can be viewed without workspace data.
- Workspace views require a valid browser authentication session.
- The workspace selector should reflect only memberships returned by the API.
- Document state should be refreshed after upload and processing retry.
- Chat citations should expose source information from validated API results.
- Search results should preserve document and passage identity.
- Empty states should distinguish no data from failed requests.
- Provider failures should not reveal credential values in visible error text.
- The API uses same-origin paths after deployment to avoid hard-coded hostnames.
- A client-side route refresh should resolve through the configured SPA rewrite.

### Change review prompts

- Does this change add a route that needs authentication?
- Does the route verify the caller's workspace membership?
- Are all reads and writes constrained by the authorized workspace identifier?
- Can an identifier from another workspace reveal whether a record exists?
- Are request fields validated before database access?
- Are provider responses parsed and checked before persistence?
- Does a schema change have a corresponding migration?
- Does a model change require document re-embedding?
- Does an upload change remain compatible with serverless request limits?
- Does a UI flow handle loading, empty, error and success states?
- Do docs describe provider data movement and cost behavior?
- Are generated artifacts or local secrets present in the diff?
- Have lint, typecheck, tests and build been rerun after the change?
- Does the deployment plan include a preview and rollback path?

### Incident response pointers

- Disable a compromised provider key at the provider dashboard.
- Replace the affected secret in local and hosted runtime settings.
- Review recent provider and deployment activity for unexpected usage.
- Revoke active auth sessions if identity credentials were compromised.
- Restrict or disable affected API routes while investigating access issues.
- Preserve relevant logs without copying document content into incident notes.
- Identify whether any source data was exposed beyond its intended workspace.
- Rotate database credentials if connection strings were disclosed.
- Redeploy after correcting secrets so old serverless configuration is retired.
- Record the root cause and add a regression check for the failure mode.

### Backup and restore considerations

- Confirm the Neon plan's backup and restore capabilities before production use.
- Define a recovery point objective with the application owner.
- Define a recovery time objective with the application owner.
- Include uploaded `BYTEA` content in backup planning.
- Test restoration into an isolated database before relying on backups.
- Verify Prisma migrations can apply cleanly to the restored database.
- Check pgvector extension availability after restore.
- Confirm indexes are present or can be rebuilt after recovery.
- Validate a representative document, chunk, citation and conversation after restore.
- Keep backup procedures separate from source repository deployment steps.

### Capacity considerations

- PostgreSQL storage grows with both source file bytes and extracted chunks.
- Embedding vectors consume space and add index maintenance overhead.
- Large indexes can increase migration, backup and restore time.
- Each serverless function instance may establish database connections.
- Use pooled runtime connections and reserve direct connections for migrations.
- Provider request quotas can become a throughput bottleneck.
- Synchronous uploads occupy request capacity while providers are running.
- Evaluation runs multiply retrieval and generation provider calls by item count.
- The current ten-item evaluation cap limits one source of unbounded work.
- Monitor database connection counts, storage and provider usage after launch.

### Support information to collect

- Capture the deployment environment name and timestamp.
- Capture the request route and a non-sensitive correlation identifier.
- Record whether the failure affects one workspace or all workspaces.
- Record document type and approximate size without sharing its content.
- Include the API status code and safe error category.
- Note whether the failure is repeatable and what action preceded it.
- Do not collect bearer tokens, passwords, connection strings or API keys.
- Do not attach private source files to public support requests.
- Include relevant migration identifier if the incident follows a schema change.
- Include provider request identifiers only if they contain no private data.

## Release readiness checklist

- [ ] All production dependencies reviewed for current security advisories.
- [ ] Authentication provider enabled and tested on a preview deployment.
- [ ] Workspace access tests cover authorized and unauthorized users.
- [ ] Database migrations applied to the intended environment.
- [ ] Production and preview secrets set independently in Vercel.
- [ ] Source repository has a remote and the intended branch is pushed.
- [ ] No secret or private data appears in the commit diff.
- [ ] Upload, search, chat, citations and file access verified end to end.
- [ ] Provider billing, rate limits and data handling reviewed.
- [ ] Error monitoring and rollback procedure documented.
- [ ] Production deployment URL checked after deploy.

## Version and status notes

This README describes the repository as inspected on 2026-12-04. Provider APIs, pricing, platform limits, package vulnerabilities and model availability change over time. Verify current official provider and platform documentation before operational changes.

The reported successful build and integration checks are historical checkpoints from this workspace. Re-run them against the final commit and intended production configuration before release.

No production URL is listed because no production deployment has been completed. No GitHub repository URL is listed because no remote is configured in the current checkout.
