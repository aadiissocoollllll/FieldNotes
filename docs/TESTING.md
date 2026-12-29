# Testing

Run:

```bash
npm run db:generate
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
git diff --check
```

Integration tests require PostgreSQL and Redis. External-provider tests use deterministic local tests where possible. Real Google, GitHub, IEEE, SMTP, S3/Azure and production deployment verification require real credentials and cannot be inferred from unit tests.

Do not run destructive Redis commands against shared or production Redis.
