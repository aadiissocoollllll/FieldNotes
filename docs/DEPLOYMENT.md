# Production deployment

## Required services

1. Managed PostgreSQL.
2. Managed Redis.
3. S3-compatible storage or Azure Blob Storage.
4. Transactional email provider.
5. Persistent API host.
6. Persistent worker host.
7. Vercel frontend.

## Release sequence

1. Provision services and obtain credentials.
2. Set production and preview environment variables separately.
3. Run Prisma migrations from a direct database connection.
4. Deploy the API.
5. Verify `/ready`.
6. Deploy the worker.
7. Verify Redis queue health and worker heartbeat.
8. Deploy the frontend.
9. Verify registration, email delivery, sign-in, public discovery and private workspace access.
10. Verify upload, download, scheduled publication and queue retry behavior.

## Rollback

Keep application releases immutable. Roll back the API/frontend to the previous compatible release when possible. Do not reverse migrations without a reviewed, tested rollback migration. Preserve database and object-storage backups.

## Current external blockers

Real deployment requires operator-supplied domains, managed service credentials, OAuth application credentials, email credentials and legal/operator identity details. These values are intentionally not committed.
