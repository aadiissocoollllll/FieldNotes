# Production readiness

The web and Express API have Vercel production projects; the API is served through Vercel Functions with request-duration and payload limits. The BullMQ worker is a separate persistent service and is not a Vercel function. The production web deployment and API health endpoints were reachable at the last inspection, but the latest API build failed and the production alias was still serving an earlier successful build. See the [Vercel deployment runbook](./VERCEL_DEPLOYMENT.md) for the observed state and safe release sequence.

Before production:

1. Supply real domains and TLS termination.
2. Supply production PostgreSQL, Redis, Kafka, storage and email credentials.
3. Configure OAuth providers.
4. Set production-only secrets.
5. Run reviewed migrations once as a separate release operation against a backup-tested database; Vercel builds must not migrate the database.
6. Deploy the API and web projects on Vercel only after build and compatibility checks pass.
7. Deploy the persistent worker outside Vercel Functions.
8. Verify health, queue, email, storage and authentication.
9. Complete legal review and supply operator identity/contact details.
10. Configure backups, monitoring and incident response.
11. Confirm production Kafka TLS/SASL, topic permissions, retention and event-consumer deduplication.
