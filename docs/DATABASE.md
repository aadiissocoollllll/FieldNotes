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

## Support data

The support migration adds `SupportTicket`, `SupportTicketMessage`, and `SupportTicketEmail` plus ticket categories, statuses, message-author roles, and notification kinds/statuses. Ticket references are unique; requester/status and ticket-message/outbox lookup paths are indexed. Ticket and message rows cascade with account deletion. Outbox rows cascade with tickets, and optional message references are set null if their message is removed.

Ticket subjects and message bodies are stored in encrypted application fields. Email notifications are durable database outbox records created transactionally with the action that triggered them; the worker marks provider acceptance, retries, and blocked or terminal failures. The outbox is not an independent retention archive.

Apply `apps/api/prisma/migrations/20261230190000_support_tickets` through the normal reviewed migration release. Do not apply it manually to production as a local test. See [support system operations](./SUPPORT_SYSTEM.md) for rollout requirements and verification.
