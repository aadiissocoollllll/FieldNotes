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

The worker requires `REDIS_URL`, `JWT_SECRET`, `THANATOS_API_INTERNAL_URL` (or compatibility alias `FIELDNOTES_API_INTERNAL_URL`), and production API reachability.

## Operational guarantees

- Use a restart policy of `unless-stopped` or the host equivalent.
- Stop accepting new work during shutdown.
- Allow BullMQ to finish or release active jobs.
- Use one durable Redis namespace and do not point the worker at a disposable preview Redis instance.
- Monitor BullMQ waiting, active, failed and stalled counts.
- Keep worker and API queue names aligned.

The worker heartbeat is stored in Redis as `fieldnotes:worker:last-seen`.
