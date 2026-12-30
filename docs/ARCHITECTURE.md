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

Support tickets are API-owned PostgreSQL records. The API authorizes requester and allowlisted-agent access, encrypts subject/message fields, and writes notification outbox events in the same transaction as ticket changes. The persistent worker polls the authenticated internal API processor; it does not perform support delivery from a web request.

The web application does not own private authorization decisions. Every protected API route independently authenticates and authorizes the request.

## Production boundaries

The web frontend and Express API have Vercel projects; the API runs as request-driven Vercel Functions with bounded execution time and payload size. A persistent API host is also possible where workloads require it. The BullMQ worker is always-on and must remain a separate persistent process. PostgreSQL, Redis and storage are external managed services.

The worker must remain running independently. API and worker use the same queue name and Redis instance, but only the worker consumes jobs.

Public publishing and engagement writes add metadata-only events to a PostgreSQL outbox in the same transaction. The worker forwards pending records to Kafka and acknowledges them only after broker delivery. Delivery is at-least-once; downstream consumers must deduplicate by `eventId`. Event payloads must not contain article bodies, private-source metadata, or chat plaintext.

Kafka is configured by `KAFKA_BROKERS`, `KAFKA_FEED_EVENTS_TOPIC`, and TLS/SASL settings. Local Compose provides a single-node KRaft broker for development; production should use a managed or independently operated Kafka cluster with TLS and restricted topic credentials. The support notification poller is part of the same persistent worker; without that worker, tickets can be stored while notifications remain pending. Support delivery also requires its mailbox, staff allowlist and transactional email-provider configuration.

## Readiness

- `/live`: process liveness only.
- `/ready`: database and Redis readiness.
- `/health`: detailed dependency health.
