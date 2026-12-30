# Production readiness

The web and Express API have Vercel production deployments; the API is served through Vercel Functions with request-duration and payload limits. Both production projects are READY on commit `0d2caf7`; API `/live` and `/ready` passed, and `/ready` reported PostgreSQL and Redis healthy. The support migration was applied before code deployment. The BullMQ worker remains a separate persistent service and is not a Vercel function. See the [Vercel deployment runbook](./VERCEL_DEPLOYMENT.md) for the release evidence and remaining operational gaps.

## Remaining production-readiness work

1. Configure a monitored `SUPPORT_EMAIL`, minimal `SUPPORT_STAFF_EMAILS`, and a verified transactional email provider.
2. Deploy and verify the persistent worker outside Vercel Functions; the support outbox and other durable jobs require it.
3. Isolate Preview database, Redis, OAuth callbacks, and email before using Preview; current API Preview variables include Production database and Redis targets.
4. Run authenticated database-backed verification of support, messaging, social, security, and accessibility workflows with isolated test accounts and data.
5. Confirm backups, monitoring, alerting, recovery objectives, and restore procedures.
6. Complete legal review and supply operator identity/contact details; draft legal copy is not adopted policy.
7. Confirm production Kafka TLS/SASL, topic permissions, retention, and event-consumer deduplication.
8. Investigate the four high-severity dependency advisories reported by Vercel installs; they were not remediated in this release.
9. Make the PostgreSQL SSL mode explicit before the `pg-connection-string` 3 / `pg` 9 upgrade; current runtime warnings show the default alias behavior.
10. Configure log drains or an equivalent monitoring destination and alerting; none were listed at inspection.
