# THANATOS architecture

THANATOS is a monorepo containing:

- `apps/web`: Next.js App Router public and authenticated interface.
- `apps/api`: Express API, Prisma, authentication, authorization, file handling and public discovery.
- `apps/worker`: independent BullMQ worker for durable background work.
- Managed PostgreSQL: application and migration state.
- Managed Redis: BullMQ, rate limiting and coordination.
- S3-compatible object storage: private uploads, datasets and future export artifacts.
- Transactional email provider: verification, password reset and notifications.

The web application does not own private authorization decisions. Every protected API route independently authenticates and authorizes the request.

## Production boundaries

The web frontend is deployable on Vercel. The API and worker are persistent processes and must not share a serverless execution model. PostgreSQL, Redis and storage are external managed services.

The worker must remain running independently. API and worker use the same queue name and Redis instance, but only the worker consumes jobs.

## Readiness

- `/live`: process liveness only.
- `/ready`: database and Redis readiness.
- `/health`: detailed dependency health.
