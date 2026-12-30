# Production readiness

The web and API projects have Vercel production deployments, but Vercel-hosted Express is not the supported production runtime for the API or worker. The supported topology is Vercel for the web app plus persistent API/worker services and managed PostgreSQL, Redis, Kafka, storage, and email.

Before production:

1. Supply real domains and TLS termination.
2. Supply production PostgreSQL, Redis, Kafka, storage and email credentials.
3. Configure OAuth providers.
4. Set production-only secrets.
5. Run migrations against a backup-tested database.
6. Deploy API and worker as persistent processes outside Vercel Functions.
7. Deploy the frontend on Vercel.
8. Verify health, queue, email, storage and authentication.
9. Complete legal review and supply operator identity/contact details.
10. Configure backups, monitoring and incident response.
11. Confirm production Kafka TLS/SASL, topic permissions, retention and event-consumer deduplication.
