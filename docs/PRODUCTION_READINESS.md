# Production readiness

Configuration and deployment boundaries are documented, but THANATOS is not production-deployed by this repository.

Before production:

1. Supply real domains and TLS termination.
2. Supply production PostgreSQL, Redis, storage and email credentials.
3. Configure OAuth providers.
4. Set production-only secrets.
5. Run migrations against a backup-tested database.
6. Deploy API and worker as persistent processes.
7. Deploy the frontend on Vercel.
8. Verify health, queue, email, storage and authentication.
9. Complete legal review and supply operator identity/contact details.
10. Configure backups, monitoring and incident response.
