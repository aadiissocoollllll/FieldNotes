# Troubleshooting

## API not ready

- Check `DATABASE_URL` and `MIGRATION_DATABASE_URL`.
- Check Redis connectivity.
- Check `/live`, `/ready`, and `/health`.
- Check request logs for request IDs.

## OAuth callback fails

- Confirm the callback URL exactly matches the provider application.
- Confirm `WEB_ORIGIN` and redirect URI use HTTPS in production.
- Confirm provider credentials are server-only.

## Email missing

- Configure SMTP or Resend.
- Check provider logs and sender-domain verification.
- Never log email credentials or verification tokens.

## Worker jobs remain queued

- Confirm the worker process is running.
- Confirm API and worker use the same Redis and queue name.
- Check `fieldnotes:worker:last-seen`.
- Inspect BullMQ failed/stalled counts.
