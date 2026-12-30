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

The latest inspected web production deployment was `READY`, and the live web root returned HTTP 200. The latest inspected API production build was `ERROR` because TypeScript inferred an overly narrow article-status array; the production API alias still returned HTTP 200 for `/live` and `/ready`, indicating an older successful deployment was serving. A local type fix and migration-free build configuration are not evidence of a successful Vercel redeployment. No production migration, environment change, or deployment is implied by this document.

The support migration and support-mailbox/staff configuration remain separate release prerequisites. See [the support system runbook](./SUPPORT_SYSTEM.md), [API deployment](./API_DEPLOYMENT.md), and [operations](./OPERATIONS.md).
