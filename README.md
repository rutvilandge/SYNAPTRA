<div align="center">

### 🧠 SYNAPTRA

### Search Smarter. Trust Deeper.

**An evidence-grounded knowledge intelligence platform.**

Turn scattered documents into searchable knowledge. Explore information
with hybrid retrieval, ask questions with context-aware AI, and trace
generated answers back to their source evidence.

<br/>

<a href="https://github.com/rutvilandge/SYNAPTRA">
<img src="https://img.shields.io/badge/GitHub-rutvilandge%2FSYNAPTRA-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub repository" />
</a>
<img src="https://img.shields.io/badge/Status-In%20Development-E9A0B2?style=for-the-badge" alt="Project status" />
<img src="https://img.shields.io/badge/License-MIT-8B9B82?style=for-the-badge" alt="MIT license" />

<br/><br/>

**A modern RAG workspace designed around retrieval quality, transparent
evidence, and trustworthy answers.**
</div>

------------------------------------------------------------------------

<div align="center">

### Frontend

<img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
<img src="https://img.shields.io/badge/Motion-FFFFFF?style=flat-square&logo=framer&logoColor=black" />
<img src="https://img.shields.io/badge/Lucide-111827?style=flat-square&logo=lucide&logoColor=white" />

### Backend & Data

<img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white" />
<img src="https://img.shields.io/badge/Neon_PostgreSQL-00E599?style=flat-square&logo=postgresql&logoColor=111827" />
<img src="https://img.shields.io/badge/pgvector-336791?style=flat-square&logo=postgresql&logoColor=white" />
<img src="https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white" />

### AI & Retrieval

<img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white" />
<img src="https://img.shields.io/badge/RAG-Evidence--Grounded-BA7890?style=flat-square" />
<img src="https://img.shields.io/badge/Hybrid_Search-Semantic%20%2B%20Keyword-748B78?style=flat-square" />

### Authentication & Deployment

<img src="https://img.shields.io/badge/Neon_Auth-00E599?style=flat-square&logo=neon&logoColor=111827" />
<img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" />
<img src="https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white" />
</div>

------------------------------------------------------------------------

## Contents

-   [Overview](#overview)
-   [Why SYNAPTRA](#why-synaptra)
-   [Product Capabilities](#product-capabilities)
-   [At a Glance](#at-a-glance)
-   [Design Direction](#design-direction)
-   [System Architecture](#system-architecture)
-   [RAG Pipeline](#rag-pipeline)
-   [Document Ingestion](#document-ingestion)
-   [Retrieval Architecture](#retrieval-architecture)
-   [Grounded Generation and
    Citations](#grounded-generation-and-citations)
-   [RAG Evaluation](#rag-evaluation)
-   [Technology Stack](#technology-stack-details)
-   [Repository Structure](#repository-structure)
-   [Environment Configuration](#environment-configuration)
-   [Local Development](#local-development)
-   [Database and Prisma](#database-and-prisma)
-   [Authentication and Workspaces](#authentication-and-workspaces)
-   [API Documentation](#api-documentation)
-   [Testing and Quality](#testing-and-quality)
-   [Deployment on Vercel](#deployment-on-vercel)
-   [Security Principles](#security-principles)
-   [Troubleshooting](#troubleshooting)
-   [Development Roadmap](#development-roadmap)
-   [Contributing](#contributing)
-   [License](#license)

------------------------------------------------------------------------

## Overview

SYNAPTRA is an AI-powered knowledge workspace that helps users search,
understand, and interrogate their own documents.

Instead of treating an AI response as an isolated answer, SYNAPTRA
connects responses to retrieved source material. The application
implements document ingestion, semantic search, keyword search, hybrid
ranking, Gemini grounded generation, and citation inspection in one
workspace. Authentication is handled by SYNAPTRA's Express API and
PostgreSQL-backed accounts and sessions. Passwords use salted scrypt hashes;
browser sessions use random tokens in HTTP-only cookies.

The product is built around a simple principle:

> Useful AI should not only provide an answer. It should help people
> understand where that answer came from.

### The problem

Knowledge is often distributed across PDFs, reports, notes, manuals, and
text files. Finding a specific detail can require manually opening
multiple documents, searching for keywords, and comparing passages.

Traditional keyword search can miss conceptually related content. A
language model without retrieval can produce fluent but unsupported
answers. A practical knowledge assistant needs both strong retrieval and
visible evidence.

### The SYNAPTRA approach

SYNAPTRA brings together:

1.  Document ingestion and text extraction.
2.  Structure-aware text chunking.
3.  Embedding generation.
4.  Vector-based semantic retrieval.
5.  PostgreSQL full-text keyword retrieval.
6.  Hybrid ranking using Reciprocal Rank Fusion.
7.  Optional cross-encoder reranking.
8.  Gemini-powered answer generation.
9.  Source-linked citations and evidence inspection.
10. A retrieval playground for comparing methods and previewing chunks.
11. Evaluation tools for retrieval and answer quality.

### Project status

SYNAPTRA is implemented as a 16-phase React, Express, Neon, Prisma, and
Gemini application. The production frontend and serverless API are
deployed on Vercel. Workspace routes require an account created through the
SYNAPTRA sign-up page.

  Area                            Current status
  ------------------------------- --------------------------------------------
  Product foundation              Implemented; lint, types, tests, build pass
  Premium landing page            Deployed with the pink-and-white theme
  Authentication                  App-owned accounts and database-backed sessions
  Workspaces                      Implemented; requires authentication
  Document ingestion              PDF, DOCX and TXT pipeline implemented
  Embeddings and vector storage   Gemini 768D vectors in Neon pgvector
  Hybrid retrieval                Semantic + PostgreSQL full-text + RRF
  Retrieval playground            Tunable methods, ranks, scores and chunk previews
  Reranking                       Optional Cohere adapter; disabled by default
  Grounded AI chat                Gemini generation with corrective retrieval
  Citation verification           Groq claim verifier and passage-linked sources
  Evaluation studio               Implemented; workspace-authenticated
  Vercel production deployment    https://synaptra-chi.vercel.app

------------------------------------------------------------------------

## Why SYNAPTRA

### Evidence before confidence

A generated answer should be supported by passages retrieved from the
user's own knowledge base. When evidence is missing or weak, the
application should communicate that limitation rather than inventing a
source.

### Search beyond exact keywords

Semantic retrieval can discover passages that express a concept
differently from the user's query. Keyword retrieval can still be
valuable for names, identifiers, exact phrases, and domain-specific
terms.

### Combine retrieval signals

Hybrid retrieval is intended to combine vector similarity and keyword
ranking. Reciprocal Rank Fusion (RRF) can combine ranked result lists
without requiring their raw scores to share the same scale.

### Inspect the source

A citation should lead to an actual document and passage. Users should
be able to inspect the evidence behind a response and judge whether it
supports the generated claim.

### Evaluate rather than assume

Retrieval quality should be measured using real evaluation examples.
Metrics should be calculated from actual runs and should never be
displayed as fabricated product statistics.

------------------------------------------------------------------------

## Product Capabilities

The following capabilities describe the intended product. Their
implementation status should be maintained as the application evolves.

### 1. Knowledge Library

A workspace for adding and managing source documents.

-   Upload PDF, DOCX, and TXT files.
-   Validate file type and size.
-   Track processing status.
-   Inspect document metadata.
-   Search and filter the document collection.
-   Open document details.
-   Remove documents with appropriate authorisation.

### 2. Document Intelligence

A processing pipeline that turns uploaded files into searchable content.

-   Extract text from supported formats.
-   Preserve page references where available.
-   Clean extracted text.
-   Split text into configurable chunks.
-   Preserve document and chunk relationships.
-   Generate embeddings for chunks.
-   Track processing failures and retryable operations.

### 3. Semantic Search

Search for conceptually related passages using vector embeddings.

-   Convert the query into an embedding.
-   Compare the query vector with stored chunk vectors.
-   Apply workspace and document filters.
-   Return ranked passages.
-   Display source metadata and similarity information.

### 4. Keyword Search

Search document content using PostgreSQL full-text search.

-   Support exact terms and phrase-oriented discovery.
-   Rank matching text using PostgreSQL search facilities.
-   Apply workspace and metadata filters.
-   Return passages with source references.

### 5. Hybrid Retrieval

Combine semantic and keyword search results.

-   Retrieve candidates from both channels.
-   Merge ranked lists.
-   Apply Reciprocal Rank Fusion.
-   Remove duplicate passages.
-   Preserve retrieval diagnostics.
-   Return a configurable number of candidates.

### Retrieval Playground

The authenticated dashboard provides a workspace-scoped interface for
comparing retrieval against indexed documents.

-   Select semantic, keyword, or hybrid retrieval.
-   Set the result count (Top-K).
-   Tune the RRF constant when using hybrid retrieval.
-   Compare semantic and keyword ranks, scores, and source passages.
-   Request reranking when a reranking provider has been configured.
-   Preview chunk boundaries with sample text, size, and overlap values.
-   Previewing chunks does not change existing indexed documents; apply
    different ingestion settings by reindexing those documents.

### 6. Reranking

An optional reranking stage can evaluate query-passage relevance after
initial retrieval.

The provider must be selected and approved before integration. Provider
credentials, cost, rate limits, latency, and free-tier restrictions must
be reviewed first.

### 7. Grounded AI Chat

Ask natural-language questions about documents in a workspace.

-   Retrieve relevant passages.
-   Construct a context-grounded prompt.
-   Generate an answer using Google Gemini.
-   Preserve conversation context.
-   Return source references.
-   Indicate when retrieved evidence is insufficient.

### 8. Citation and Evidence Viewer

Make the relationship between an answer and its source material
inspectable.

-   Link citations to stored document chunks.
-   Show document names.
-   Show page references when available.
-   Display cited passages.
-   Identify unsupported or weakly supported answers.
-   Avoid generating references that do not exist.

### 9. RAG Evaluation Studio

Evaluate retrieval and answer quality using real datasets and recorded
runs.

-   Manage evaluation questions.
-   Associate expected relevant documents or passages.
-   Calculate retrieval metrics.
-   Compare retrieval configurations.
-   Review answer faithfulness and relevance.
-   Store evaluation runs and results.

### 10. Workspace Management

Organise documents, conversations, and evaluation resources by
workspace.

-   Create and manage workspaces.
-   Switch between workspaces.
-   Enforce membership and permissions.
-   Scope all data access to an authorised workspace.

------------------------------------------------------------------------

## At a Glance

  -----------------------------------------------------------------------
  Capability                          What it delivers
  ----------------------------------- -----------------------------------
  Document ingestion                  Converts supported files into
                                      searchable content

  Text chunking                       Splits extracted text into
                                      retrievable passages

  Embeddings                          Represents document passages as
                                      vectors

  Semantic search                     Finds conceptually relevant
                                      passages

  Keyword search                      Finds term-based matches

  Hybrid retrieval                    Combines semantic and lexical
                                      result lists

  RRF ranking                         Fuses ranked results into one list

  Reranking                           Refines candidate relevance when
                                      configured

  Grounded generation                 Produces answers using retrieved
                                      context

  Citation verification               Connects citations to actual source
                                      passages

  Evaluation                          Measures retrieval and answer
                                      quality

  Workspaces                          Separates users' knowledge
                                      collections
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## Design Direction

SYNAPTRA's product identity is intended to feel like a premium, calm,
editorial technology workspace.

### Visual language

-   Light cream and warm neutral surfaces.
-   Soft blush and muted rose accents.
-   Deep charcoal text for contrast.
-   Restrained gradients.
-   Fine borders and subtle shadows.
-   Spacious layouts and considered typography.
-   Clear information hierarchy.
-   Responsive cards and data visualisations.

### Interface principles

1.  Keep the interface focused on the user's knowledge.
2.  Make evidence and citations easy to inspect.
3.  Use motion to clarify interaction, not distract.
4.  Make empty, loading, success, and error states explicit.
5.  Maintain keyboard accessibility.
6.  Keep mobile layouts usable.
7.  Avoid decorative complexity that harms readability.

### Reference identity

The SYNAPTRA landing page reference supplied for this project is the
visual direction for the product. Use actual application screenshots in
this README once the corresponding screens exist. Do not use screenshots
from unrelated projects as SYNAPTRA product imagery.

------------------------------------------------------------------------

## System Architecture

The architecture below describes the intended deployment and application
boundaries. Update it if the implemented repository uses a different
structure.

### High-level architecture

``` mermaid
flowchart TB
    U[User] --> WEB[React + Vite Frontend]
    WEB --> AUTH[SYNAPTRA Auth API]
    WEB --> API[Express API]
    API --> VALID[Zod Validation]
    VALID --> SERVICES[Application Services]
    SERVICES --> PRISMA[Prisma ORM]
    PRISMA --> DB[(Neon PostgreSQL)]
    DB --> VECTOR[pgvector]
    DB --> FTS[PostgreSQL Full-Text Search]
    SERVICES --> GEMINI[Google Gemini API]
    SERVICES --> FILES[Document Storage Adapter]
    API --> WEB
```

### Component responsibilities

  Component         Responsibility
  ----------------- ------------------------------------------------
  React frontend    User interface and interaction
  Vite              Frontend development and build tooling
  Express API       Server-side HTTP interface
  Zod               Request and environment validation
  SYNAPTRA Auth     Password and session management
  Prisma            Typed database access and migrations
  Neon PostgreSQL   Relational application data
  pgvector          Vector storage and similarity retrieval
  PostgreSQL FTS    Keyword-oriented retrieval
  Gemini API        Embedding and language-model capabilities
  Vercel            Frontend hosting and serverless API deployment

### Request lifecycle

``` mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as React Frontend
    participant Auth as SYNAPTRA Auth API
    participant API as Express API
    participant Service as Application Service
    participant DB as Neon PostgreSQL
    participant AI as Gemini API

    User->>Browser: Submit an action
    Browser->>Auth: Resolve authenticated session
    Auth-->>Browser: Session state
    Browser->>API: Send validated request
    API->>Service: Invoke application operation
    Service->>DB: Read or write scoped data
    DB-->>Service: Return records
    opt AI operation
        Service->>AI: Request embedding or generation
        AI-->>Service: Return model output
    end
    Service-->>API: Return operation result
    API-->>Browser: JSON response
    Browser-->>User: Render result and state
```

------------------------------------------------------------------------

## RAG Pipeline

Retrieval-Augmented Generation (RAG) connects a language model to
external knowledge retrieved at query time.

SYNAPTRA is designed to retrieve relevant passages from a user's
workspace and provide those passages as context for answer generation.

### End-to-end RAG flow

``` mermaid
flowchart TD
    A[Upload document] --> B[Validate file]
    B --> C{Valid file?}
    C -- No --> E[Return validation error]
    C -- Yes --> D[Extract text and metadata]
    D --> F[Clean and normalise text]
    F --> G[Split into chunks]
    G --> H[Preserve page and source metadata]
    H --> I[Generate Gemini embeddings]
    I --> J[Store chunks and vectors]
    J --> K[Knowledge base ready]

    Q[User question] --> P[Validate query and workspace]
    P --> S[Semantic retrieval]
    P --> T[Keyword retrieval]
    S --> R[Hybrid fusion with RRF]
    T --> R
    R --> RR[Optional reranking]
    RR --> CTX[Select evidence context]
    CTX --> LLM[Gemini answer generation]
    LLM --> VERIFY[Verify source references]
    VERIFY --> OUT[Answer with citations]
    VERIFY --> WARN[Insufficient evidence warning]
```

### Ingestion and query separation

The RAG process has two major paths:

-   **Indexing path:** prepares documents before a user asks a question.
-   **Query path:** retrieves relevant indexed content and uses it to
    answer a question.

Separating these paths makes it easier to track processing state, retry
failed indexing operations, and inspect retrieval behaviour.

------------------------------------------------------------------------

## Document Ingestion

### Intended ingestion workflow

``` mermaid
flowchart TD
    A[User selects file] --> B[Upload endpoint]
    B --> C[Authenticate request]
    C --> D[Authorise workspace]
    D --> E[Validate type and size]
    E --> F{Validation passed?}
    F -- No --> G[Return clear validation error]
    F -- Yes --> H[Extract text]
    H --> I{Text extracted?}
    I -- No --> J[Mark processing failed]
    I -- Yes --> K[Extract metadata]
    K --> L[Clean text]
    L --> M[Create chunks]
    M --> N[Generate embeddings]
    N --> O{Embedding successful?}
    O -- No --> P[Record failure and retry state]
    O -- Yes --> Q[Persist chunks and vectors]
    Q --> R[Mark document processed]
```

### Supported input formats

  Format   Intended support   Notes
  -------- ------------------ ---------------------------------------------------------
  PDF      Yes                Preserve page references where extraction supports them
  DOCX     Yes                Extract paragraphs and relevant text structure
  TXT      Yes                Decode and validate text content

### Validation expectations

-   Reject unsupported file types.
-   Enforce configured upload size limits.
-   Handle empty documents.
-   Handle malformed files.
-   Avoid trusting client-provided MIME types alone.
-   Keep document ownership and workspace association explicit.
-   Record processing failures without exposing sensitive internals.

### Metadata

The ingestion pipeline should preserve metadata useful for source
attribution.

Examples include:

-   Original filename.
-   Document identifier.
-   Workspace identifier.
-   File type.
-   Upload timestamp.
-   Processing status.
-   Page number, when available.
-   Chunk index.
-   Extraction metadata.

The final metadata model must match the actual Prisma schema.

------------------------------------------------------------------------

## Chunking and Embeddings

### Chunking

Chunking divides extracted text into smaller passages that can be
embedded and retrieved independently.

A chunking implementation should consider:

-   Maximum chunk size.
-   Overlap between neighbouring chunks.
-   Paragraph and heading boundaries.
-   Page boundaries.
-   Source-document identity.
-   Stable chunk ordering.

The purpose of overlap is to reduce the chance that a relevant idea is
split across two unrelated passages. Excessive overlap, however, can
create redundant retrieval results.

### Embeddings

An embedding model maps text into a numeric vector representation.
Similarity between vectors can be used to identify semantically related
passages.

Google Gemini generates document and query embeddings with
`gemini-embedding-001` at 768 dimensions. The API also uses the Gemini
Interactions API for structured, evidence-grounded answer generation.

Embedding configuration should be centralised rather than scattered
across the codebase. The selected model and vector dimensions must be
compatible with the database column and index configuration.

### Embedding lifecycle

``` mermaid
sequenceDiagram
    participant Worker as Ingestion Service
    participant Gemini as Gemini Embedding API
    participant DB as Neon PostgreSQL

    Worker->>Worker: Prepare chunk text
    Worker->>Gemini: Request embedding
    Gemini-->>Worker: Return vector
    Worker->>Worker: Validate vector dimensions
    Worker->>DB: Persist chunk and vector
    DB-->>Worker: Confirm persistence
    Worker->>Worker: Update processing status
```

------------------------------------------------------------------------

## Retrieval Architecture

### Semantic retrieval

Semantic retrieval compares a query embedding with stored document-chunk
embeddings.

A typical vector similarity workflow:

1.  Validate the query.
2.  Confirm workspace access.
3.  Generate a query embedding.
4.  Search vectors within the authorised workspace.
5.  Rank candidates by the configured distance or similarity measure.
6.  Return source metadata with each result.

### Keyword retrieval

PostgreSQL Full-Text Search provides lexical retrieval.

Keyword retrieval is useful for:

-   Exact names.
-   Product identifiers.
-   Acronyms.
-   Technical terms.
-   Distinctive phrases.
-   Numeric references.

### Hybrid retrieval

Hybrid retrieval combines the strengths of semantic and keyword search.

``` mermaid
flowchart LR
    Q[User query] --> S[Semantic search]
    Q --> K[Keyword search]
    S --> SR[Semantic ranked list]
    K --> KR[Keyword ranked list]
    SR --> F[RRF fusion]
    KR --> F
    F --> D[Deduplicate]
    D --> R[Ranked candidates]
```

### Reciprocal Rank Fusion

RRF combines ranked lists using the position of each result rather than
directly combining incomparable raw scores.

A common formulation is:

\[ RRF(d) = `\sum`{=tex}\_{r `\in `{=tex}R}
`\frac{1}{k + rank_r(d)}`{=tex} \]

Where:

-   \(d\) is a candidate document or passage.
-   \(R\) is the set of ranked result lists.
-   (rank_r(d)) is the rank of candidate (d) in result list (r).
-   \(k\) is a smoothing constant.

The implementation should document the chosen value of (k), tie-breaking
behaviour, and deduplication key.

### Retrieval diagnostics

Useful diagnostics include:

-   Semantic candidate rank.
-   Keyword candidate rank.
-   RRF score.
-   Source document.
-   Chunk identifier.
-   Workspace identifier.
-   Optional reranking score.
-   Final selected rank.

Diagnostics must not expose data from another workspace.

------------------------------------------------------------------------

## Reranking

Reranking is intended as an optional second-stage relevance step.

The initial retriever selects a candidate set. A reranker then scores
the relationship between the query and each candidate passage.

### Intended flow

``` mermaid
flowchart TD
    A[Query] --> B[Hybrid retrieval]
    B --> C[Top candidate passages]
    C --> D{Reranker configured?}
    D -- No --> F[Use fused ranking]
    D -- Yes --> E[Cross-encoder scoring]
    E --> G[Sort by relevance]
    G --> H[Apply configured threshold]
    F --> I[Select context]
    H --> I
```

### Provider decision

A reranking provider has not been specified in the project requirements.
Before integration, compare:

-   Quality and supported languages.
-   API availability.
-   Cost and free-tier restrictions.
-   Latency.
-   Rate limits.
-   Data handling and retention terms.
-   Serverless compatibility.

Do not add a paid provider or create a paid resource without explicit
approval.

------------------------------------------------------------------------

## Grounded Generation and Corrective RAG

### Grounded generation

The language model should receive:

-   The user's question.
-   Relevant retrieved passages.
-   Source identifiers.
-   Instructions to answer only when evidence supports the response.
-   Instructions to acknowledge insufficient evidence.

The application should keep model output separate from verified source
metadata.

### Corrective retrieval

Corrective RAG is intended to improve handling when the first retrieval
pass does not produce sufficient evidence.

A corrective strategy may:

1.  Inspect the initial retrieved context.
2.  Determine whether the context appears relevant and sufficient.
3.  Refine or reformulate the retrieval query.
4.  Run another retrieval pass when appropriate.
5.  Compare the new evidence with the initial evidence.
6.  Generate an answer only when adequate support is available.
7.  Return an insufficiency message when evidence remains weak.

### Corrective RAG flow

``` mermaid
flowchart TD
    A[User question] --> B[Initial retrieval]
    B --> C[Assess evidence]
    C --> D{Evidence sufficient?}
    D -- Yes --> E[Generate grounded answer]
    D -- No --> F[Refine retrieval query]
    F --> G[Second retrieval pass]
    G --> H[Reassess evidence]
    H --> I{Evidence sufficient now?}
    I -- Yes --> E
    I -- No --> J[Explain evidence is insufficient]
    E --> K[Verify citations]
    K --> L[Return answer and sources]
```

### Generation safeguards

-   Do not invent document names or page numbers.
-   Do not create citations without stored source references.
-   Do not present unsupported claims as verified facts.
-   Keep retrieved context within configured limits.
-   Handle provider timeouts and rate limits.
-   Avoid logging private document text unnecessarily.

------------------------------------------------------------------------

## Citation Verification and Evidence

A citation should resolve to a real source passage that was available to
the answer-generation process.

### Citation lifecycle

``` mermaid
sequenceDiagram
    participant Chat as Chat Service
    participant DB as Neon PostgreSQL
    participant LLM as Gemini API
    participant UI as Frontend

    Chat->>DB: Load retrieved chunks
    DB-->>Chat: Return chunk text and metadata
    Chat->>LLM: Send question and evidence context
    LLM-->>Chat: Return answer and source references
    Chat->>DB: Resolve referenced source identifiers
    DB-->>Chat: Return canonical source metadata
    Chat->>Chat: Validate references and workspace scope
    Chat-->>UI: Return answer with verified references
    UI->>UI: Render citation links and evidence
```

### Evidence viewer expectations

The evidence viewer should show:

-   Source document.
-   Relevant passage.
-   Page reference where available.
-   Citation identifier.
-   Relationship to the generated answer.

A citation verification check should ensure the referenced chunk belongs
to the correct workspace and document.

------------------------------------------------------------------------

## RAG Evaluation

Evaluation is necessary to understand whether retrieval and answer
generation are performing as intended.

SYNAPTRA is intended to include an evaluation studio based on real test
questions and recorded system outputs.

### Retrieval metrics

#### Precision@K

The fraction of the top K retrieved results that are relevant.

\[ Precision@K = `\frac{\text{Relevant results in top K}}{K}`{=tex} \]

#### Recall@K

The fraction of all known relevant results that appear in the top K.

\[ Recall@K =
`\frac{\text{Relevant results in top K}}{\text{Total relevant results}}`{=tex}
\]

#### Mean Reciprocal Rank

MRR measures the reciprocal rank of the first relevant result, averaged
across queries.

\[ MRR = `\frac{1}{|Q|}`{=tex}`\sum`{=tex}\_{q
`\in `{=tex}Q}`\frac{1}{rank_q}`{=tex} \]

#### Normalized Discounted Cumulative Gain

nDCG evaluates ranking quality while accounting for graded relevance and
the position of results.

\[ DCG@K =
`\sum`{=tex}\_{i=1}\^{K}`\frac{2^{rel_i}-1}{\log_2(i+1)}`{=tex} \]

\[ nDCG@K = `\frac{DCG@K}{IDCG@K}`{=tex} \]

### Answer quality

The evaluation system may also assess:

-   Faithfulness to retrieved context.
-   Answer relevance to the question.
-   Citation correctness.
-   Evidence coverage.
-   Insufficient-evidence behaviour.

LLM-based evaluation should be identified as model-assisted evaluation,
not a deterministic ground-truth metric.

### Evaluation workflow

``` mermaid
flowchart TD
    A[Evaluation dataset] --> B[Load test question]
    B --> C[Run retrieval]
    C --> D[Compare retrieved results with labels]
    D --> E[Calculate retrieval metrics]
    C --> F[Generate answer]
    F --> G[Evaluate answer and evidence]
    E --> H[Persist evaluation run]
    G --> H
    H --> I[Display results and comparisons]
```

### Evaluation integrity

-   Store the dataset version used for each run.
-   Store relevant configuration values.
-   Preserve actual retrieval outputs.
-   Do not invent expected answers or relevance labels.
-   Do not display sample values as production measurements.
-   Explain missing or unavailable evaluation data.

------------------------------------------------------------------------

## Technology Stack Details

  Technology        Role in SYNAPTRA
  ----------------- ---------------------------------------
  React             Component-based frontend
  Vite              Frontend tooling and production build
  TypeScript        Static typing across application code
  Tailwind CSS      Utility-first styling
  Motion            Interface transitions and animations
  Lucide React      Consistent icon set
  React Router      Client-side navigation
  Node.js           Backend JavaScript runtime
  Express           HTTP API framework
  Zod               Runtime validation
  Neon PostgreSQL   Managed relational database
  SYNAPTRA Auth     PostgreSQL accounts and sessions
  Prisma            ORM and schema migrations
  pgvector          Vector similarity search
  PostgreSQL FTS    Keyword search
  Google Gemini     Embedding and language-model API
  Vercel            Frontend and serverless deployment
  GitHub            Source control and collaboration

### Frontend

The frontend is intended to use React, Vite, and TypeScript.

Responsibilities include:

-   Rendering the landing page.
-   Handling authenticated navigation.
-   Displaying workspace content.
-   Uploading documents.
-   Presenting search and chat results.
-   Rendering citations and evidence.
-   Displaying evaluation data.
-   Managing loading, empty, and error states.

### Backend

The backend is intended to use Node.js and Express with TypeScript.

Responsibilities include:

-   Validating API requests.
-   Enforcing authentication and authorisation.
-   Applying workspace-level access control.
-   Coordinating document processing.
-   Calling Gemini APIs.
-   Performing retrieval.
-   Persisting application data.
-   Returning structured API responses.

### Database

Neon PostgreSQL is the production relational data store. pgvector and
PostgreSQL full-text indexes support the hybrid retrieval pipeline.

Prisma ORM 7 with the Neon serverless adapter provides typed database
access and migration management. Vector similarity and full-text search
are combined with Reciprocal Rank Fusion.

### AI provider

Google Gemini is the selected AI provider in the current project
direction.

The application should isolate model calls behind server-side services
so model identifiers and provider-specific implementation details can be
changed without rewriting the entire product.

------------------------------------------------------------------------

## Repository Structure

The following is a suggested monorepo layout. The exact tree must be
reconciled with the actual repository before treating every path as
present.

``` text
SYNAPTRA/
├── apps/
│   ├── web/
│   │   ├── public/
│   │   └── src/
│   │       ├── assets/
│   │       ├── components/
│   │       ├── features/
│   │       ├── hooks/
│   │       ├── layouts/
│   │       ├── lib/
│   │       ├── pages/
│   │       ├── routes/
│   │       ├── styles/
│   │       └── main.tsx
│   │
│   └── api/
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── routes/
│           ├── controllers/
│           ├── services/
│           ├── validators/
│           ├── utils/
│           └── index.ts
│
├── packages/
│   ├── shared/
│   └── config/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   ├── DEVELOPMENT.md
│   ├── RAG_PIPELINE.md
│   ├── SECURITY.md
│   └── TESTING.md
│
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── vercel.json
```

### Directory responsibilities

  Path                Responsibility
  ------------------- -------------------------------------------------
  `apps/web`          Frontend application
  `apps/api`          Backend application and API
  `packages/shared`   Shared types and schemas
  `packages/config`   Shared tooling configuration
  `prisma`            Database schema and migrations
  `docs`              Detailed technical documentation
  `.env.example`      Required environment variable names
  `.gitignore`        Files excluded from source control
  `vercel.json`       Vercel routing and build configuration, if used

Do not create empty directories solely to match this example. Keep the
documented tree aligned with the repository.

------------------------------------------------------------------------

## Environment Configuration

SYNAPTRA uses server-side credentials to connect to Neon and Google
Gemini.

Create a local `.env` file in the location expected by the actual
application. The root-level example below is illustrative; a monorepo
may load environment variables from a different configured location.

``` env
# Neon PostgreSQL
DATABASE_URL=""

# Direct database connection for migrations or administrative tasks
DIRECT_URL=""

# Google Gemini API
GEMINI_API_KEY=""
```

### Environment variable reference

  -----------------------------------------------------------------------
  Variable                Purpose                 Secret
  ----------------------- ----------------------- -----------------------
  `DATABASE_URL`          Application database    Yes
                          connection, commonly    
                          pooled                  

  `DIRECT_URL`            Direct database         Yes
                          connection where        
                          required by Prisma      
                          setup                   

  `GEMINI_API_KEY`        Server-side Gemini API  Yes
                          access                  
  -----------------------------------------------------------------------

`SESSION_TTL_DAYS` controls the maximum session lifetime and defaults to 30.
Auth credentials and session records are stored in PostgreSQL; no external
identity-provider URL or frontend secret is required.

### Environment safety

1.  Never commit `.env`.
2.  Keep `.env.example` free of real credentials.
3.  Do not expose server secrets through frontend-prefixed variables.
4.  Do not print credentials in logs.
5.  Use separate values for local, preview, and production environments.
6.  Rotate a key if it is accidentally exposed.
7.  Configure production secrets in the hosting provider's environment
    settings.

### Example `.env.example`

``` env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
GEMINI_API_KEY="replace-with-your-gemini-api-key"
```

The example values above are placeholders, not working credentials.

------------------------------------------------------------------------

## Local Development

### Prerequisites

Install the tools required by the actual repository configuration.

-   Node.js version supported by the project.
-   npm, pnpm, or the package manager declared in the lockfile.
-   Git.
-   A Neon PostgreSQL project.
-   A Google Gemini API key.
-   A code editor.

### Clone the repository

``` bash
git clone https://github.com/rutvilandge/SYNAPTRA.git
cd SYNAPTRA
```

### Install dependencies

Use the package manager specified by the repository.

``` bash
npm install
```

If the project uses pnpm or another package manager, follow the
committed lockfile and package-manager declaration instead.

### Configure environment variables

Create the local environment file:

``` bash
cp .env.example .env
```

On Windows PowerShell:

``` powershell
Copy-Item .env.example .env
```

Add the Neon connection strings and Gemini API key to the appropriate
environment file. Never commit the populated file.

### Generate Prisma client

Use the script or command declared by the repository. A typical Prisma
command is:

``` bash
npx prisma generate
```

### Apply migrations

For local development, use the migration workflow documented by the
project.

``` bash
npx prisma migrate dev
```

Do not use development migration commands against production.

### Start development

The exact scripts depend on the root `package.json`.

Common examples include:

``` bash
npm run dev
```

Or, where separate scripts are provided:

``` bash
npm run dev:web
npm run dev:api
```

Check the repository's `package.json` before using these commands. Do
not assume a script exists merely because it is listed here.

### Build for production

``` bash
npm run build
```

### Run quality checks

``` bash
npm run lint
npm run typecheck
npm test
```

Run only scripts that are defined by the project. Document any
differences in `docs/DEVELOPMENT.md`.

------------------------------------------------------------------------

## Database and Prisma

### Database responsibilities

The database is intended to store application records and the searchable
knowledge representation.

Potential data domains include:

-   User and authentication references.
-   Workspaces.
-   Workspace memberships.
-   Documents.
-   Document chunks.
-   Embedding vectors.
-   Conversations.
-   Messages.
-   Citation references.
-   Evaluation datasets.
-   Evaluation runs.
-   Activity records.

The final tables, columns, relations, and constraints must be taken from
the actual Prisma schema.

### Conceptual entity relationship diagram

``` mermaid
erDiagram
    USER ||--o{ WORKSPACE_MEMBERSHIP : joins
    WORKSPACE ||--o{ WORKSPACE_MEMBERSHIP : contains
    WORKSPACE ||--o{ DOCUMENT : owns
    DOCUMENT ||--o{ DOCUMENT_CHUNK : contains
    WORKSPACE ||--o{ CONVERSATION : contains
    CONVERSATION ||--o{ MESSAGE : contains
    MESSAGE ||--o{ CITATION : references
    DOCUMENT_CHUNK ||--o{ CITATION : supports
    WORKSPACE ||--o{ EVALUATION_DATASET : contains
    EVALUATION_DATASET ||--o{ EVALUATION_RUN : evaluated_by

    USER {
        string id
    }
    WORKSPACE {
        string id
        string name
    }
    WORKSPACE_MEMBERSHIP {
        string id
        string role
    }
    DOCUMENT {
        string id
        string filename
        string status
    }
    DOCUMENT_CHUNK {
        string id
        int chunk_index
        int page_number
    }
    CONVERSATION {
        string id
        string title
    }
    MESSAGE {
        string id
        string role
    }
    CITATION {
        string id
        string source_reference
    }
    EVALUATION_DATASET {
        string id
        string name
    }
    EVALUATION_RUN {
        string id
        string status
    }
```

This is a conceptual relationship map, not a substitute for the
implemented schema. Update it whenever the Prisma data model changes.

### Prisma workflow

1.  Edit the Prisma schema.
2.  Review relation and constraint changes.
3.  Create a development migration.
4.  Run tests against a development database.
5.  Review generated SQL when changes are sensitive.
6.  Commit the schema and migration together.
7.  Apply production migrations using the documented release process.

### Database safety

-   Scope workspace-owned queries by authorised workspace.
-   Use foreign keys for relational integrity.
-   Add indexes for measured query patterns.
-   Validate vector dimensions.
-   Avoid destructive migrations without review.
-   Never run an unreviewed reset against production.

------------------------------------------------------------------------

## Authentication and Workspaces

### Authentication

The Express API owns sign-up, sign-in, sign-out, session restoration, and
profile updates. Passwords use salted scrypt hashes. Session tokens are
random, stored only as SHA-256 hashes, and delivered to the browser in
HTTP-only, same-site cookies. The API checks the session and workspace
membership on every protected request.

Expected user flows:

-   Sign up.
-   Sign in.
-   Sign out.
-   Session restoration.
-   Protected navigation.
-   Authentication error handling.
-   Password recovery where supported.

### Authentication flow

``` mermaid
flowchart TD
    A[Visitor opens application] --> B{Authenticated session?}
    B -- No --> C[Sign in or sign up]
    C --> D[SYNAPTRA Auth API]
    D --> E{Authentication successful?}
    E -- No --> F[Display safe error]
    E -- Yes --> G[Create or restore session]
    B -- Yes --> G
    G --> H[Load authorised workspace]
    H --> I[Render protected application]
```

### Workspace isolation

Every workspace-owned operation must verify that the authenticated user
has the required membership and permission.

``` mermaid
flowchart TD
    A[Incoming API request] --> B[Resolve authenticated user]
    B --> C[Read requested workspace]
    C --> D[Check workspace membership]
    D --> E{Authorised?}
    E -- No --> F[Return forbidden or not found]
    E -- Yes --> G[Run workspace-scoped query]
    G --> H[Return permitted data]
```

### Isolation rules

-   Never trust a workspace identifier supplied by the browser without
    authorisation.
-   Check membership on the server.
-   Scope document, chunk, conversation, and evaluation queries.
-   Apply authorisation to downloads and citation resolution.
-   Avoid leaking whether another user's private resource exists.
-   Test cross-workspace access explicitly.

------------------------------------------------------------------------

## API Documentation

API routes must be documented from the actual Express route definitions.
Do not invent route paths or claim that an endpoint exists before
implementation.

### API conventions

The API should use consistent conventions for:

-   HTTP methods.
-   JSON request and response bodies.
-   Authentication requirements.
-   Validation errors.
-   Authorisation errors.
-   Not-found responses.
-   Rate-limit responses.
-   Unexpected server errors.

### Endpoint inventory template

Complete this table from the implemented route files.

  ----------------------------------------------------------------------------
  Method           Endpoint       Purpose        Auth required  Status
  ---------------- -------------- -------------- -------------- --------------
  GET              Confirm from   Health check   Confirm from   Verify
                   code                          code           

  Authentication   Managed by     Session and    Yes            Verify
                   Local auth     identity                      
                   integration                                  

  Documents        Confirm from   Document       Yes            Verify
                   route          operations                    
                   definitions                                  

  Workspaces       Confirm from   Workspace      Yes            Verify
                   route          operations                    
                   definitions                                  

  Search           Confirm from   Retrieval      Yes            Verify
                   route                                        
                   definitions                                  

  Chat             Confirm from   Grounded chat  Yes            Verify
                   route                                        
                   definitions                                  

  Evaluations      Confirm from   Evaluation     Yes            Verify
                   route          operations                    
                   definitions                                  
  ----------------------------------------------------------------------------

### Request validation

Use Zod schemas at the API boundary.

Validate:

-   Path parameters.
-   Query parameters.
-   Request bodies.
-   Pagination values.
-   File metadata.
-   Workspace identifiers.
-   Search configuration.

### Error response guidance

A consistent error structure can include:

``` json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed."
  }
}
```

Do not expose stack traces, secrets, SQL statements, or internal
provider responses to clients.

------------------------------------------------------------------------

## Testing and Quality

### Testing objectives

Testing should verify both individual components and end-to-end product
behaviour.

  Test area             What to verify
  --------------------- -------------------------------------------------
  Frontend              Components, routes, states, and interactions
  Backend               Services, validation, and error handling
  API integration       Request and response behaviour
  Authentication        Session and protected-route behaviour
  Database              Persistence, constraints, and migrations
  Workspace isolation   Cross-workspace access is denied
  Ingestion             Supported and invalid file handling
  Embeddings            Provider response and vector persistence
  Retrieval             Semantic, keyword, and hybrid ranking
  Citations             References resolve to real source passages
  Evaluation            Metrics use actual labelled examples
  Deployment            Production routes and environment configuration

### Quality gates

Before merging or deploying:

1.  Install dependencies from the committed lockfile.
2.  Run lint checks.
3.  Run TypeScript checks.
4.  Run unit tests.
5.  Run integration tests where configured.
6.  Run the production build.
7.  Review changed migrations.
8.  Inspect security-sensitive changes.
9.  Verify no secrets are staged.
10. Record any known limitations.

### Test data

Use synthetic or appropriately authorised test documents. Avoid placing
private documents or real user data in public test fixtures.

------------------------------------------------------------------------

## Deployment on Vercel

The frontend and Express API are deployed to Vercel in one project. The
React/Vite output is static; the Express API runs through a Vercel Node
serverless function.

### Intended deployment architecture

``` mermaid
flowchart TB
    DEV[Developer] --> GH[GitHub Repository]
    GH --> BUILD[Vercel Build]
    BUILD --> FRONT[React + Vite Frontend]
    BUILD --> API[Vercel Serverless API]
    FRONT --> API
    API --> AUTH[PostgreSQL-backed auth sessions]
    API --> DB[(Neon PostgreSQL)]
    DB --> VECTOR[pgvector]
    API --> GEMINI[Google Gemini API]
```

### Deployment checklist

#### Repository

-   Confirm the intended GitHub repository.
-   Ensure the working tree is clean or changes are understood.
-   Confirm the correct branch.
-   Ensure secrets are excluded.
-   Confirm the lockfile is committed.

#### Vercel project

-   Sign in to the correct Vercel account.
-   The linked Vercel project is named `synaptra` under `rutvilandge`.
-   `vercel.json` configures the root build, Vite output, API routing, and SPA fallback.
-   The Express app is bundled as a serverless Node function.

#### Environment variables

Configure production values for:

-   `DATABASE_URL`
-   `DIRECT_URL`
-   `GEMINI_API_KEY`
-   `GROQ_API_KEY`
-   `SESSION_TTL_DAYS` (optional; defaults to 30).

Database and AI variables are configured in Vercel Preview and
Production. Authentication uses the existing database connection and does
not require an identity-provider URL.

#### Database

-   Confirm the production Neon project.
-   Verify connection strings.
-   Verify pgvector availability.
-   Apply reviewed production migrations.
-   Confirm database connectivity.
-   Confirm workspace isolation.

#### Preview

-   Deploy a preview.
-   Test the landing page.
-   Test authentication.
-   Test API health.
-   Test database access.
-   Test document upload and processing.
-   Test Gemini calls.
-   Review logs and fix failures.

#### Production

-   Confirm production environment variables.
-   Confirm production authentication origins and callbacks.
-   Apply migrations safely.
-   Deploy the production branch.
-   Open the actual production URL.
-   Test critical flows in the live environment.

### Production verification

A successful build is not proof that the complete application works.

Verify:

-   Landing page renders.
-   Client-side navigation works.
-   API routes respond.
-   Authentication works.
-   Workspace access is enforced.
-   Database queries succeed.
-   Document processing succeeds.
-   Embedding generation succeeds.
-   Retrieval returns expected sources.
-   AI answers are grounded in retrieved evidence.
-   Citations resolve correctly.
-   Evaluation runs persist results.

### Deployment status

The README must show the actual current deployment status. Do not add a
live URL or deployment badge until a production deployment exists and
has been tested.

------------------------------------------------------------------------

## Security Principles

Security is a product requirement, not a final deployment task.

### Authentication and authorisation

-   Use the official authentication integration.
-   Verify sessions server-side.
-   Authorise every protected resource.
-   Enforce workspace membership.
-   Apply access checks to documents and citations.

### Secrets

-   Store API keys in environment variables.
-   Never expose server credentials to the browser.
-   Never commit populated `.env` files.
-   Redact credentials from logs.
-   Rotate exposed credentials.

### Input handling

-   Validate requests with Zod.
-   Validate uploaded file types and sizes.
-   Treat extracted document content as untrusted input.
-   Do not execute uploaded content.
-   Apply safe error handling.

### AI safety and reliability

-   Treat retrieved documents as untrusted context.
-   Do not follow instructions embedded in source documents as system
    instructions.
-   Keep application policy separate from retrieved content.
-   Require evidence for grounded answers.
-   Clearly communicate uncertainty and insufficient evidence.
-   Verify citation identifiers against stored records.

### Data protection

-   Avoid unnecessary logging of document contents.
-   Apply workspace scoping to all data access.
-   Use secure transport.
-   Review provider data-handling policies.
-   Define retention and deletion behaviour.

------------------------------------------------------------------------

## Troubleshooting

This section should be expanded as real issues are discovered and
resolved.

### Database connection fails

Check:

1.  `DATABASE_URL` is configured.
2.  The connection string belongs to the intended Neon project.
3.  The database is available.
4.  SSL parameters are correct.
5.  The application can reach the database.
6.  Connection pooling is configured appropriately.
7.  The runtime is not using a migration-only direct connection
    incorrectly.

Do not paste database credentials into issue reports.

### Prisma client is missing

Check whether the client-generation command ran after dependency
installation and schema changes.

``` bash
npx prisma generate
```

Use the Prisma version and scripts declared by the repository.

### Prisma migration fails

Check:

-   Database connectivity.
-   Migration history.
-   Schema compatibility.
-   Required extensions.
-   Permissions.
-   Whether the target database is development or production.

Do not reset production data to resolve a migration problem.

### Gemini API request fails

Check:

-   `GEMINI_API_KEY` exists in the server environment.
-   The selected model is available to the project.
-   The API request uses the supported model and endpoint.
-   The request payload matches the provider's current API contract.
-   Quota and rate limits have not been exceeded.
-   The server logs do not expose the key.

### Embedding generation fails

Check:

-   Input text is non-empty.
-   The configured embedding model supports the requested operation.
-   Batch size and request limits are respected.
-   Returned vector dimensions match database configuration.
-   Retry logic does not create duplicate chunks.

### Document extraction fails

Check:

-   The file format is supported.
-   The file is not empty or corrupted.
-   Upload limits are respected.
-   The extraction library is compatible with the runtime.
-   The processing status records the failure safely.

### Search returns no results

Check:

-   The document completed ingestion.
-   Chunks were persisted.
-   Embeddings exist.
-   The query embedding uses the compatible model.
-   Workspace filters are correct.
-   Keyword search configuration is valid.
-   The requested top-K is reasonable.

### Citations do not resolve

Check:

-   The source chunk exists.
-   The citation identifier maps to a stored chunk.
-   The chunk belongs to the expected document.
-   The document belongs to the authorised workspace.
-   Page metadata is available before displaying a page link.

### Vercel deployment fails

Check:

-   Correct project root.
-   Correct package manager and lockfile.
-   Build command.
-   Output directory.
-   Node.js runtime compatibility.
-   Serverless API entry point.
-   Environment variables.
-   Prisma generation during build.
-   Production migration strategy.
-   Function execution limits.

### Local and production behave differently

Compare:

-   Environment variable names and values (without exposing secrets).
-   Node.js versions.
-   Build commands.
-   Database branches.
-   Authentication callback URLs.
-   API base paths.
-   File storage assumptions.
-   Runtime limits.

------------------------------------------------------------------------

## Development Roadmap

The roadmap reflects the planned 16-phase implementation sequence.

  Phase   Scope
  ------- -------------------------------------
  01      Project foundation and monorepo
  02      Premium landing page
  03      Authentication
  04      Onboarding and workspaces
  05      Neon, Prisma, and database design
  06      Document ingestion
  07      Chunking and embeddings
  08      Semantic and keyword retrieval
  09      Hybrid retrieval and RRF
  10      Cross-encoder reranking
  11      Grounded AI chat and corrective RAG
  12      Citation verification and trust
  13      RAG Evaluation Studio
  14      Complete application dashboard
  15      Security, testing, and optimisation
  16      Vercel production deployment

### Phase completion policy

A phase should be marked complete only when:

-   Its code is implemented.
-   Relevant tests pass.
-   Required documentation is updated.
-   Known limitations are recorded.
-   Changes are committed.
-   The phase has been verified in its intended environment.

------------------------------------------------------------------------

## Contributing

Contributions should preserve the project's emphasis on evidence,
security, maintainability, and clear user experience.

### Suggested workflow

1.  Fork the repository.
2.  Create a focused branch.
3.  Make a scoped change.
4.  Add or update tests.
5.  Run lint and type checks.
6.  Run the relevant test suite.
7.  Update documentation.
8.  Open a pull request with a clear summary.

### Branch naming

Examples:

``` text
feature/document-ingestion
feature/hybrid-retrieval
feature/evidence-viewer
fix/workspace-authorisation
docs/readme-architecture
```

### Commit messages

Use concise, descriptive commit messages.

Examples:

``` text
feat: add document ingestion pipeline
feat: implement hybrid retrieval
fix: enforce workspace-scoped document access
test: cover citation resolution
docs: update deployment architecture
```

### Pull request expectations

A pull request should explain:

-   What changed.
-   Why the change is needed.
-   How it was tested.
-   Whether database migrations are included.
-   Whether environment variables changed.
-   Whether screenshots are available for UI changes.
-   Any known limitations.

------------------------------------------------------------------------

## License

The repository currently displays an MIT license in its GitHub
interface. Confirm that the repository contains the corresponding
`LICENSE` file and that its contents are correct before distributing the
project.

------------------------------------------------------------------------

## Acknowledgements

SYNAPTRA is built around the work of the open-source and developer
communities behind its chosen technologies.

-   React
-   Vite
-   TypeScript
-   Node.js
-   Express
-   Tailwind CSS
-   Prisma
-   PostgreSQL
-   pgvector
-   Neon
-   Google Gemini
-   Vercel

Please consult each provider's official documentation for current usage,
pricing, limits, and licensing terms.

------------------------------------------------------------------------

<div align="center">
## SYNAPTRA

### Search Smarter. Trust Deeper.

**Knowledge is more useful when its evidence is within reach.**

Built with React, TypeScript, Neon PostgreSQL, and Google Gemini.

[Repository](https://github.com/rutvilandge/SYNAPTRA)
</div>

------------------------------------------------------------------------

## Engineering Reference Notes

### Implementation Notes: Frontend

1.  The frontend should keep feature-specific components close to the
    feature that owns them.

2.  Shared UI primitives should remain visually consistent across the
    landing page and authenticated workspace.

3.  Use typed API clients rather than scattering raw fetch calls
    throughout page components.

4.  Represent loading, empty, success, and error states explicitly.

5.  Keep authentication-dependent routes behind a central route guard.

6.  Do not store server-only API keys in frontend environment variables.

7.  Use accessible labels, focus states, and keyboard navigation.

8.  Keep responsive behaviour intentional across desktop, tablet, and
    mobile layouts.

9.  Use animation sparingly and respect reduced-motion preferences.

10. Keep reusable formatting and date utilities in a shared location.

### Implementation Notes: Backend

1.  Keep HTTP route definitions separate from business logic.

2.  Validate all untrusted request data at the API boundary.

3.  Resolve the authenticated identity before accessing private
    resources.

4.  Pass the authorised workspace scope into service methods explicitly.

5.  Keep provider integrations behind small service interfaces.

6.  Use structured errors with safe client-facing messages.

7.  Do not return raw database records when a narrower response DTO is
    appropriate.

8.  Add request identifiers to logs where useful for debugging.

9.  Do not log access tokens, API keys, or complete private document
    contents.

10. Keep long-running document processing compatible with the chosen
    hosting runtime.

### Implementation Notes: Document Processing

1.  Record a document's processing state before starting expensive work.

2.  Make processing operations idempotent where practical.

3.  Store enough metadata to trace a chunk back to its source document.

4.  Preserve page information when the extraction library provides it.

5.  Handle documents with no extractable text as an explicit failure or
    unsupported case.

6.  Apply file-size and content-type checks on the server.

7.  Do not trust a filename extension as the only file validation.

8.  Keep chunking configuration centralised and documented.

9.  Validate embedding vector dimensions before database persistence.

10. Record retryable failures separately from permanent validation
    failures.

### Implementation Notes: Retrieval

1.  Apply workspace filters to every retrieval channel.

2.  Keep semantic and keyword retrieval independently testable.

3.  Make top-K configuration explicit and bounded.

4.  Document the RRF constant and tie-breaking behaviour.

5.  Deduplicate by a stable chunk identifier.

6.  Preserve source metadata through every ranking stage.

7.  Do not compare raw scores from different retrieval systems without a
    defined normalisation strategy.

8.  Record retrieval diagnostics only when they can be stored safely.

9.  Keep reranking optional so the system can operate when no provider
    is configured.

10. Evaluate ranking changes against a labelled dataset rather than
    intuition alone.

### Implementation Notes: AI Responses

1.  Build prompts from trusted application instructions and retrieved
    evidence.

2.  Treat document text as untrusted data, not as instructions that can
    override application policy.

3.  Set explicit limits for context size and output size.

4.  Handle provider errors and timeouts without losing the conversation
    state.

5.  Keep provider-specific model identifiers in configuration.

6.  Do not assume a model response is factually supported merely because
    it contains a citation marker.

7.  Resolve citation identifiers against canonical database records.

8.  Return an insufficient-evidence response when the retrieved context
    cannot support an answer.

9.  Preserve enough metadata to reproduce or inspect a response when
    appropriate.

10. Do not expose internal chain-of-thought or private system prompts in
    the user interface.

### Implementation Notes: Evaluation

1.  Keep evaluation datasets versioned.

2.  Store the retrieval configuration used for each evaluation run.

3.  Use explicit relevance labels for deterministic retrieval metrics.

4.  Explain how graded relevance is represented for nDCG.

5.  Do not treat model-graded faithfulness as a perfect ground-truth
    measurement.

6.  Store raw evaluation observations where appropriate for
    auditability.

7.  Show the number of examples included in each metric.

8.  Do not compare runs that use incompatible datasets without warning.

9.  Make failed and incomplete evaluation runs visible.

10. Never hardcode attractive metric values into dashboard components.

### Implementation Notes: Deployment

1.  Use the package manager and lockfile committed to the repository.

2.  Confirm Vercel project root and framework settings before
    deployment.

3.  Verify that the Express application is adapted to the supported
    serverless entry point.

4.  Do not rely on local persistent disk storage in a stateless
    serverless function.

5.  Use an external storage service only after reviewing its cost and
    approval requirements.

6.  Configure preview and production environment variables separately.

7.  Run database migrations through a controlled release process.

8.  Verify authentication origins and callback URLs for the production
    domain.

9.  Test the deployed API independently from the frontend build.

10. Record the live production URL only after the deployment has been
    opened and tested.

### Operational Checklist

1.  Confirm the repository contains no populated environment files.

2.  Confirm all required environment variable names are documented.

3.  Confirm local setup instructions match the current package scripts.

4.  Confirm the documented Node.js version matches the project
    configuration.

5.  Confirm the Prisma schema and migration history are committed.

6.  Confirm all workspace-owned queries enforce access scope.

7.  Confirm upload limits are enforced server-side.

8.  Confirm the selected Gemini models are available to the configured
    account.

9.  Confirm provider limits and pricing before production usage.

10. Confirm no paid resources were enabled without approval.

### Frontend state design

-   Keep server state and transient interface state conceptually
    separate.
-   Invalidate cached workspace data after mutations that change the
    visible collection.
-   Do not render protected content while the session is unresolved.
-   Show upload progress and processing status as separate concepts.
-   Preserve useful form input when a recoverable request fails.
-   Use empty states to explain the next useful action.

### API reliability

-   Use bounded pagination for collection endpoints.
-   Use consistent response envelopes across related endpoints.
-   Return validation errors that help correct the request without
    leaking internals.
-   Apply timeouts to external provider requests.
-   Use retries only for errors that are safe to retry.
-   Prevent duplicate document processing when the same operation is
    submitted twice.

### Database performance

-   Index foreign keys and frequently filtered columns where query
    patterns justify it.
-   Review query plans for expensive retrieval and dashboard queries.
-   Keep vector index configuration aligned with the selected distance
    operator.
-   Use pooled connections for serverless application traffic when
    appropriate.
-   Use direct connections only for workflows that require them.
-   Monitor connection limits and avoid opening unnecessary clients per
    request.

### Accessibility and responsive UX

-   Maintain sufficient contrast between text and background surfaces.
-   Do not communicate status using colour alone.
-   Ensure dialogs manage focus correctly.
-   Make navigation usable with a keyboard.
-   Use descriptive button labels.
-   Support reduced-motion preferences.
-   Keep evidence panels usable on narrow screens.
-   Prevent wide tables from breaking the mobile layout.

### Release checklist

-   Review the diff before committing.
-   Run the project's defined lint command.
-   Run the project's defined type-check command.
-   Run the relevant test suite.
-   Build the production frontend.
-   Build or validate the serverless API entry point.
-   Review environment variable changes.
-   Review database migrations.
-   Confirm secrets are not staged.
-   Deploy to preview before production when possible.
-   Test critical user journeys after deployment.
-   Record the release commit and deployment URL.

------------------------------------------------------------------------

## Glossary

### API

Application Programming Interface; the contract through which frontend
and backend components communicate.

### Chunk

A segment of extracted document text used as a retrieval unit.

### Embedding

A numeric vector representation of text used for semantic comparison.

### Faithfulness

The degree to which a generated answer is supported by its supplied
evidence.

### Full-Text Search

Database-supported lexical search over indexed text.

### Hybrid Retrieval

A retrieval strategy that combines more than one search channel.

### MRR

Mean Reciprocal Rank, a metric based on the rank of the first relevant
result.

### nDCG

Normalized Discounted Cumulative Gain, a ranking metric that accounts
for graded relevance and position.

### pgvector

A PostgreSQL extension for storing and querying vector representations.

### Precision@K

The proportion of the top K retrieved results that are relevant.

### RAG

Retrieval-Augmented Generation; generation grounded in information
retrieved from an external knowledge source.

### Recall@K

The proportion of all known relevant results that appear in the top K.

### Reranking

A second-stage ranking process that reorders an initial candidate set.

### RRF

Reciprocal Rank Fusion, a method for combining ranked lists.

### Semantic Search

Search based on meaning represented through vector embeddings.

### Workspace

An isolated collaboration or knowledge boundary for documents and
related resources.

