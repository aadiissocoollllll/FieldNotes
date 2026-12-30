# Operations

This document describes repository operational checks; use the [Vercel release runbook](./VERCEL_DEPLOYMENT.md) for production deployment procedures.

## Service checks

- API `/live` reports process liveness.
- API `/ready` checks PostgreSQL and Redis and returns `503` if either dependency is unavailable.
- API `/health` reports database and Redis health details.
- The worker writes a Redis heartbeat and logs job completion or failure.

## Deployment boundaries

- The Next.js web application is configured for Vercel.
- The Express API may run as a Vercel serverless function; the repository's API project config uses Express functions with a 30-second maximum duration. The BullMQ worker is a separate persistent process and must not be deployed as an ordinary Vercel serverless function.
- API builds must not run database migrations. Apply migrations only once through the reviewed release process before deploying code that requires the new schema. Do not run production migrations as a local build or validation side effect.
- The inspected Vercel Preview API currently shares Production database and Redis variables. Do not run preview workflows until isolated Preview resources are configured.

## Diagnostics

1. Check the relevant Vercel deployment state and its build events.
2. For API failures, check `/live`, then `/ready`, and correlate application logs using `x-request-id`.
3. For background work, inspect worker logs and the relevant BullMQ queue; failed jobs may contain private identifiers, so restrict access.
4. Confirm required configuration is present without printing secret values.

Production API `/ready` currently reports database and Redis healthy. Provider delivery, alerting configuration, recovery objectives, and backup restoration have not been independently verified.

## Support service

The repository includes authenticated support tickets, persistent conversation messages, allowlisted agent access, and a transactional email outbox. This is not evidence that support is staffed or live email is configured.

Before enabling the support experience in a production environment:

1. The reviewed support migration has been applied to Production. Apply it separately to each other environment before deploying the support API there.
2. Configure `SUPPORT_EMAIL` to a monitored mailbox and a minimal `SUPPORT_STAFF_EMAILS` allowlist.
3. Configure and verify a transactional provider (`RESEND_API_KEY` plus `SMTP_FROM`, or all required SMTP settings including `SMTP_FROM`).
4. Deploy the persistent worker with access to the same API, database, Redis, and encryption settings. The support poller runs inside this worker; Vercel serverless execution is not a substitute.
5. Submit one test ticket, verify requester isolation and support-agent access with separate accounts, confirm the provider accepts notification email, and independently verify mailbox delivery.
6. Monitor `PENDING`, `BLOCKED`, and `FAILED` notification states. `SENT` means provider acceptance only.

Current linked-hosting inventory did not show `SUPPORT_EMAIL` or `SUPPORT_STAFF_EMAILS`, and no worker project was listed. Mail delivery and worker processing therefore remain unverified. Secret values were not inspected. The support migration and API/web deployment were performed with explicit authorization; no production environment-variable changes were made.
