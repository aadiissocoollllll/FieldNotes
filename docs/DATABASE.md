# Database

THANATOS uses PostgreSQL through Prisma.

## Production migration

Use a direct migration connection separate from pooled application traffic:

```bash
DATABASE_URL="$DATABASE_URL" MIGRATION_DATABASE_URL="$MIGRATION_DATABASE_URL" npm run db:migrate -w @fieldnotes/api
```

Never run destructive resets or manual schema deletion against production.

## Backups

Configure provider-level automated backups and a tested restore procedure. Record the actual retention period in the operator's deployment documentation. This repository cannot assert a provider backup retention period.

Before schema rollout:

1. Back up the database.
2. Validate migrations from a production-shaped clone.
3. Run migrations from a controlled release job.
4. Deploy the API and worker compatible with the migrated schema.
5. Verify `/ready` and critical workflows.
