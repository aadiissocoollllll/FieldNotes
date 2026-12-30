# Operations

This document describes the repository's current operational checks; it is not a production runbook for an unverified deployment.

## Service checks

- API `/live` reports process liveness.
- API `/ready` checks PostgreSQL and Redis and returns `503` if either dependency is unavailable.
- API `/health` reports database and Redis health details.
- The worker writes a Redis heartbeat and logs job completion or failure.

## Deployment boundaries

- The Next.js web application is configured for Vercel.
- The Express API may run as a Vercel serverless function; the repository's API project config uses Express functions with a 30-second maximum duration. The BullMQ worker is a separate persistent process and must not be deployed as an ordinary Vercel serverless function.
- API builds must not run database migrations. Apply migrations only once through the reviewed release process before deploying code that requires the new schema. Do not run production migrations as a local build or validation side effect.
- Keep preview credentials and databases isolated from production.

## Diagnostics

1. Check the relevant Vercel deployment state and its build events.
2. For API failures, check `/live`, then `/ready`, and correlate application logs using `x-request-id`.
3. For background work, inspect worker logs and the relevant BullMQ queue; failed jobs may contain private identifiers, so restrict access.
4. Confirm required configuration is present without printing secret values.

No live provider credentials, production resource health, alerting configuration, recovery objectives, or backup restoration have been verified in this workspace.

## Support service

The repository includes authenticated support tickets, persistent conversation messages, allowlisted agent access, and a transactional email outbox. This is not evidence that support is staffed or live email is configured.

Before enabling the support experience in a production environment:

1. Apply the reviewed support database migration using the approved release job.
2. Configure `SUPPORT_EMAIL` to a monitored mailbox and a minimal `SUPPORT_STAFF_EMAILS` allowlist.
3. Configure and verify a transactional provider (`RESEND_API_KEY` plus `SMTP_FROM`, or all required SMTP settings including `SMTP_FROM`).
4. Deploy the persistent worker with access to the same API, database, Redis, and encryption settings. The support poller runs inside this worker; Vercel serverless execution is not a substitute.
5. Submit one test ticket, verify requester isolation and support-agent access with separate accounts, confirm the provider accepts notification email, and independently verify mailbox delivery.
6. Monitor `PENDING`, `BLOCKED`, and `FAILED` notification states. `SENT` means provider acceptance only.

Current linked-hosting inventory did not show `SUPPORT_EMAIL` or `SUPPORT_STAFF_EMAILS`, and no worker project was listed. Mail delivery and worker processing therefore remain unverified. Secret values were not inspected. No production migration, configuration change, or deployment was performed.
