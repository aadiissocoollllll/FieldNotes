# Worker deployment

The BullMQ worker is an independent, always-on process. It must not run as a Vercel function.

## Docker

```bash
docker build -f apps/worker/Dockerfile -t thanatos-worker .
docker run --env-file .env.production thanatos-worker
```

## Production command

```bash
npm ci
npm run build -w @fieldnotes/worker
npm run start -w @fieldnotes/worker
```

The worker requires `REDIS_URL`, `JWT_SECRET`, `THANATOS_API_INTERNAL_URL` (or compatibility alias `FIELDNOTES_API_INTERNAL_URL`), `KAFKA_BROKERS`, and production API reachability. Production Kafka connections require `KAFKA_SSL=true`; configure SASL username/password together when the broker requires them.

## Operational guarantees

- Use a restart policy of `unless-stopped` or the host equivalent.
- Stop accepting new work during shutdown.
- Allow BullMQ to finish or release active jobs.
- Use one durable Redis namespace and do not point the worker at a disposable preview Redis instance.
- Monitor BullMQ waiting, active, failed and stalled counts.
- Keep worker and API queue names aligned.
- Keep the Kafka feed-events topic provisioned and grant the worker only the required write permissions.
- Kafka delivery is at-least-once. Consumers must deduplicate messages using `eventId`.
- The process polls the API's support email outbox every 15 seconds. Keep the worker online and able to reach the configured API; an API-only deployment does not deliver support email notifications.
- Support email delivery additionally requires API configuration for `SUPPORT_EMAIL`, `SUPPORT_STAFF_EMAILS`, `WEB_ORIGIN`, and a working Resend or SMTP provider. Tickets remain available in the application when delivery is blocked.
- Email events stuck in `PROCESSING` are made eligible for retry after ten minutes. Delivery retries are bounded; monitor ticket notification states and worker/API logs.

The worker heartbeat is stored in Redis as `fieldnotes:worker:last-seen`.

See [support system operations](./SUPPORT_SYSTEM.md) for recipients, privacy limitations and delivery verification.
