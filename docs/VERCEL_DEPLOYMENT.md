# Vercel deployment and release operations

This runbook describes the repository's two linked Vercel projects and separates application deployment from database and worker operations. Vercel build commands must never make production database changes.

## Linked project topology

| Project | Repository root | Framework | Responsibility |
|---|---|---|---|
| `field-notes-ydnb` | `apps/web` | Next.js | User-facing web application |
| `field-notes` | `apps/api` | Express | HTTP API exposed through Vercel Functions |

The web project's `/api/*` rewrite targets the API project. The API project's catch-all rewrite sends incoming requests to the Express app. Its `api/**/*.ts` functions have a 30-second maximum duration; this is not an always-on Node.js process.

The BullMQ worker is separate and requires persistent hosting. A Vercel function cannot replace the worker's continuous queue polling or support-email outbox processing. The linked-project inventory did not show a worker project, so worker hosting must be independently configured and verified.

## Build and migration boundary

`apps/api/vercel.json` runs the API build. `npm run build -w @fieldnotes/api` generates the Prisma client and compiles TypeScript; it does not apply migrations. The web build also must not apply migrations.

For a schema change:

1. Review the migration SQL and confirm compatibility with the currently deployed application.
2. Confirm a recoverable database backup and use the dedicated direct migration connection.
3. Run the migration once through an approved release process:

   ```bash
   DATABASE_URL="$DATABASE_URL" MIGRATION_DATABASE_URL="$MIGRATION_DATABASE_URL" npm run db:migrate -w @fieldnotes/api
   ```

4. Verify migration completion and relevant data invariants.
5. Deploy the application version that depends on the new schema.
6. Verify API readiness and affected user workflows.

Do not run production migrations from a Vercel build, a per-instance startup hook, a local build, or multiple replicas. A build must remain safe to retry.

## Environment isolation

- Set production and preview values separately for both projects.
- Preview deployments must use isolated databases, Redis, OAuth callbacks, and email providers; do not assume preview variables are safe without checking their target and environment. In the inspected API project, database and Redis variables were assigned to both Production and Preview. Do not exercise a preview API until Preview has its own isolated resources and the web preview targets that API.
- Keep secrets in Vercel's environment settings, never in source or `NEXT_PUBLIC_*` variables.
- Use the API's runtime `DATABASE_URL` for application queries and a direct connection for `MIGRATION_DATABASE_URL`.
- Configure `WEB_ORIGIN` to the exact frontend origin and match OAuth callback URLs to the deployed API.
- Set the support mailbox, a minimal support staff allowlist, and transactional email provider only after the mailbox is monitored and the persistent worker is running.

## Deployment and verification

Before deployment, confirm the intended branch, project, target environment, migration state, preview isolation, and required environment-variable names. Never inspect or print secret values as part of this check.

After deployment:

1. Confirm the deployment is `READY` and its commit matches the intended source revision.
2. Check the web root and a representative public page.
3. Check API `/live` for process liveness and `/ready` for PostgreSQL and Redis readiness.
4. Verify the web rewrite reaches the correct API project.
5. Exercise authenticated flows with test accounts and verify authorization boundaries.
6. Verify worker heartbeat, queue processing, and provider acceptance independently; `SENT` means accepted by the email provider, not delivered to the recipient's inbox.
7. Review deployment and runtime errors, then record any unverified workflows.

## Last observed production state

On 2026-12-30, the approved migration release applied `20261230190000_support_tickets` to Production, then API and web deployments for commit `0d2caf7` both reached `READY`. The API production build used `npm run db:generate && tsc -p tsconfig.json` and did not run migrations. Authenticated Vercel checks returned HTTP 200 for API `/live` and `/ready` (database and Redis reported healthy); the unauthenticated support-ticket endpoint returned the expected HTTP 401. The web root, Help Centre, Support, Mission, Approach, and public-sections API rewrite returned HTTP 200.

No production environment-variable changes were made. Support email still cannot be considered operational: `SUPPORT_EMAIL` and `SUPPORT_STAFF_EMAILS` were absent, and no persistent worker project was listed. The inspected Preview API variables still share Production database and Redis resources, so preview workflow testing remains unsafe. Vercel install logs also reported four high-severity dependency advisories; they have not been remediated in this release. See [the support system runbook](./SUPPORT_SYSTEM.md), [API deployment](./API_DEPLOYMENT.md), and [operations](./OPERATIONS.md).

The 30-minute runtime scan grouped eight API warnings about `pg-connection-string` treating `sslmode=prefer`, `require`, and `verify-ca` as `verify-full`; these were warning records, not application exceptions. Four error-level log entries in the same window contained that warning and no separate application error. Make the intended `sslmode=verify-full` explicit before upgrading to `pg-connection-string` 3 / `pg` 9. No Vercel drains were configured at inspection, so external log shipping and alerting remain gaps.
