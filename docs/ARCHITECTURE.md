# THANATOS architecture

THANATOS is a monorepo containing:

- `apps/web`: Next.js App Router public and authenticated interface.
- `apps/api`: Express API, Prisma, authentication, authorization, file handling and public discovery.
- `apps/worker`: independent BullMQ worker for durable background work.
- Managed PostgreSQL: application and migration state.
- Managed Redis: BullMQ, rate limiting and coordination.
- Apache Kafka: durable downstream stream for public feed and engagement events.
- S3-compatible object storage: private uploads, datasets and future export artifacts.
- Transactional email provider: verification, password reset and notifications.

The web application does not own private authorization decisions. Every protected API route independently authenticates and authorizes the request.

## Production boundaries

The web frontend is deployable on Vercel. The API and worker are persistent processes and must not share a serverless execution model. PostgreSQL, Redis and storage are external managed services.

The worker must remain running independently. API and worker use the same queue name and Redis instance, but only the worker consumes jobs.

Public publishing and engagement writes add metadata-only events to a PostgreSQL outbox in the same transaction. The worker forwards pending records to Kafka and acknowledges them only after broker delivery. Delivery is at-least-once; downstream consumers must deduplicate by `eventId`. Event payloads must not contain article bodies, private-source metadata, or chat plaintext.

Kafka is configured by `KAFKA_BROKERS`, `KAFKA_FEED_EVENTS_TOPIC`, and TLS/SASL settings. Local Compose provides a single-node KRaft broker for development; production should use a managed or independently operated Kafka cluster with TLS and restricted topic credentials.

## Readiness

- `/live`: process liveness only.
- `/ready`: database and Redis readiness.
- `/health`: detailed dependency health.
