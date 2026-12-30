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

## Support coverage

The API suite includes focused email-template tests and support-route integration coverage. The route tests require isolated `AUTH_TEST_DATABASE_URL` and `AUTH_TEST_REDIS_URL` values; without both, database-backed authorization, persistence and status assertions are skipped and must not be reported as verified. Run the tests with dedicated disposable test resources, never production or shared Redis.

The platform integration workflow also covers public/private publishing boundaries, research workspaces, reactions, follows, bookmarks, threaded comments and moderation, plus one-to-one messaging, encrypted message storage, participant isolation, read state, unread counts, and per-user conversation hiding. It requires the same isolated database and Redis variables. The current run skipped that database-backed workflow because those resources were unavailable.

The support email unit test does not send real email. End-to-end delivery verification requires a test provider/account, a running persistent worker, and independent confirmation at a test mailbox. Provider acceptance and a `SENT` outbox state do not establish inbox delivery.
