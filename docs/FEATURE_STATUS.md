# Feature status

Status reflects repository evidence. A route rendering is not equivalent to an end-to-end verified workflow.

## Implemented surfaces

- Public and private content taxonomy, including editorial and research document types.
- Editorial/research/workspace routes.
- Account settings, sessions, privacy preferences and export generation.
- Reference library and BibTeX/RIS/CSL-oriented APIs.
- Google, GitHub and configurable IEEE OAuth routes.
- Redis-backed worker and scheduled publication job.
- Authenticated Studio article listing and ID-based editor.
- Authenticated Studio collections for white papers, research papers, research notes, working papers, technical reports, research briefs, policy briefs, case studies, datasets, literature reviews and review articles. Their creation actions select the matching document type in the shared editor.
- Authenticated support ticket creation, requester-scoped ticket listing and conversations, allowlisted support-agent access/status updates, and a persisted notification outbox. See `SUPPORT_SYSTEM.md` for exact configuration and limits.
- Searchable Help Centre guides, support entry points, and expanded mission/approach content that distinguish product principles from verified capabilities.

## Verification status

- Prisma schema validation passes. The latest local API typecheck was terminated by the environment (exit 143), but the deployed API's Vercel production build completed successfully on commit `0d2caf7`; worker and web typechecks passed before the last local changes.
- API suite: 21 passed, 3 database-backed integration tests skipped because isolated `AUTH_TEST_DATABASE_URL` and `AUTH_TEST_REDIS_URL` were unavailable.
- Support email HTML escaping has focused unit coverage; support route tests cover creation, requester isolation, staff access, replies, status changes, closed-ticket behavior, and blocked delivery when isolated database and Redis test services are configured.
- The platform database integration workflow includes publication visibility, workspace operations, likes/reposts/follows, bookmarks, threaded comments and moderation, plus participant-authorized encrypted messaging, read state, unread counts and per-user conversation hiding. It was skipped in the current run because isolated database and Redis services were unavailable.
- Support browser tests were added but not verified: the Playwright-managed Next.js development server was terminated during startup (exit 143). The current production build attempt was also terminated (exit 143) before completion.
- Database-backed authorization, persistence and publishing workflows require an available isolated test database and authenticated test accounts. Test results must be refreshed after the current support, documentation, and outbox changes.
- No real Google, GitHub, IEEE, SMTP/Resend, S3/Azure, support mailbox, worker deployment, or production hosting credentials are asserted as verified.

## Incomplete or blocked

- The support migration and API/web release are deployed. Production support mailbox/staff configuration, transactional provider setup, and persistent worker deployment are still unverified. The linked Vercel environment inventory did not include `SUPPORT_EMAIL` or `SUPPORT_STAFF_EMAILS`, and no worker project was listed.
- Database-backed support integration tests and real email delivery have not been run in this environment.
- Durable asynchronous export artifact lifecycle.
- Automatic deletion worker processing.
- Complete dataset/attachment lifecycle.
- Production deployment and provider-level monitoring.
- Full route-by-route accessibility, responsive, security and performance verification.
