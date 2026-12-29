# Backups and recovery

The operator must configure PostgreSQL automated backups and test restoration. The repository does not select or assert a backup retention period.

Recommended procedure:

1. Record provider backup frequency and retention.
2. Take a pre-migration backup.
3. Test restore into an isolated database.
4. Re-run migrations and critical smoke tests.
5. Document the recovery point objective and recovery time objective.

Object storage lifecycle rules and deletion cleanup must be configured separately. The application cannot guarantee immediate removal from provider backups.
