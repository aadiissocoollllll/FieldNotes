# THANATOS

**Research, Evidence & Knowledge Infrastructure**

THANATOS is an editorial and scholarly publishing platform with private research workspaces, research projects, references, publishing workflows, publication homes, discovery, account lifecycle management and asynchronous infrastructure.

## Modules

- Public editorial and research discovery.
- Stories, articles, investigations, research papers, notes, reports and briefs.
- Private research projects, documents, sources and reference library.
- BibTeX/RIS/CSL import and export and citation formatting.
- Publication memberships and editorial review.
- Account settings, privacy, exports and deletion grace period.
- OAuth support for Google, GitHub and configurable IEEE OIDC.
- PostgreSQL persistence, Redis/BullMQ work queues and private file storage.

## Architecture

- `apps/web`: Next.js frontend.
- `apps/api`: Express API and Prisma data access.
- `apps/worker`: independent BullMQ worker.
- PostgreSQL, Redis and S3-compatible/Azure storage.

The API and worker are persistent services. They are not normal Vercel serverless functions.

## Prerequisites

- Node.js 22+
- npm
- Docker with Compose
- PostgreSQL and Redis, or the provided Compose services

## Local setup

```bash
npm run setup
npm run dev:infra
npm run db:migrate
npm run dev
```

Copy `.env.example` into `.env` and replace placeholders. Never commit real credentials.

## Validation

```bash
npm run db:generate
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
git diff --check
```

## Production

See:

- [Deployment](/docs/DEPLOYMENT.md)
- [Vercel](/docs/VERCEL_DEPLOYMENT.md)
- [API deployment](/docs/API_DEPLOYMENT.md)
- [Worker deployment](/docs/WORKER_DEPLOYMENT.md)
- [Environment variables](/docs/ENVIRONMENT_VARIABLES.md)
- [Database](/docs/DATABASE.md)
- [Storage](/docs/STORAGE.md)
- [Authentication](/docs/AUTHENTICATION.md)

Production deployment requires operator-supplied domains, credentials, email, storage, OAuth providers and legal/operator identity details.
