# FIELDNOTES Implementation Report

## Status

Phase 1 audit and product architecture are documented.

Phase 2 implementation has begun:

- Added centralized design-token variables.
- Added `ApplicationShell` to distinguish public and private environments.
- Added `WorkspaceSidebar` for consistent private navigation.
- Replaced the route-specific studio, editorial, and investigation sidebars with the shared workspace shell.
- Private routes no longer render the public header or footer.
- Sanitized `.env.example` to remove deployment credentials and replace them with local placeholders.
- Added public global search backed by published articles, topics, publications, and authors.
- Added `/disciplines` as a real editorial-discipline directory.
- Added reading-progress behavior to public article pages.
- Replaced the article editor body textarea with a TipTap rich-text writing surface.
- Added server-side article-body sanitization for supported rich-text tags and safe links.
- Added standalone private source, research-note, timeline, and submission workspace routes.
- Added bookmarks, author/publication/topic follows, notifications, and reading-library UI.
- Added reviewer assignment, article scheduling, private preview, and version-history UI/API support.
- Added rich-text image and table extensions.
- Added migration for reader features and notifications.
- Added standalone private document route.
- Added file scan-state schema and provider integration boundary.
- Added article autosave conflict detection with `updatedAt`.
- Added duplicate-safe scheduled publishing behavior.
- Added optional browser-side AES-GCM end-to-end encrypted research notes.
- Added standalone private document route.
- Added passphrase-protected private-key export and cross-device import.
- Added complete email/password auth UI and change-password API.
- Added `/signup` and password reset resend handling.
- Added private search and investigation member/activity APIs.
- Added individual discipline routes and private route proxy guards.
- Added Playwright public, recovery, private-guard, and authenticated desktop coverage.
- Added complete email/password auth UI and change-password API.
- Added `/signup`, password reset resend, private search, investigation members/activity, and discipline detail routes.
- Added Docker Compose email, Resend, malware, and worker environment wiring.
- Added CI lint, test, migration, typecheck, and build coverage.

## Verification

- PDF successfully read: yes, 45 pages.
- Prisma client generated successfully.
- Full workspace typecheck passes across API, worker, and web.
- API tests pass with explicit test-safe environment values: 11 passed, 0 failed, 2 skipped.
- Next.js production build passes and generates 32 routes.
- API production build passes.
- Browser smoke testing confirmed the public homepage renders in both light and dark themes.
- Browser smoke testing confirmed responsive mobile navigation controls are present.
- Local PostgreSQL and Redis infrastructure started successfully.
- API health is healthy with local database and Redis.
- Password login and throwaway local account verification were exercised against the API.
- `/search` and `/disciplines` browser routes render successfully.
- Web lint passes.
- Database migrations `20261229090000_reader_features` and `20261229093000_file_scan_state` apply successfully.
- API smoke tests pass for notifications, submissions, sources, notes, timeline, follows, and bookmarks.
- Local scheduling verification passed: an approved article published at its scheduled time through BullMQ and returned an already-published idempotent result on duplicate delivery.
- Local malware boundary verification passed: with no scanning provider configured, a new upload returned `UNAVAILABLE` and download returned HTTP 423.
- Browser smoke verification rendered public disciplines and private documents routes.
- API verification confirmed encrypted notes return ciphertext and empty server-readable content fields.
- Desktop Playwright authenticated journey passes: login, private workspace, documents, key export, and key import.
- Worker restart recovery passes: a delayed scheduled job publishes after worker restart and duplicate delivery is idempotent.
- Mock malware provider verification passes: `CLEARED` downloads return 200 and `REJECTED` downloads return 423.
- Live auth flow verification passes for forgot-password, reset resend, change-password, session revocation, and password restoration.
- Authenticated desktop Playwright passes for login, workspace access, documents, and private-key export/import.
- Public/recovery Playwright coverage passes on desktop and mobile.

## Backend and security

Backend changes include reader models, notifications, scheduled publishing support, and file scan state.
Private access checks and public-field allowlisting remain intact.

## Known next work

1. Supply live SMTP or Resend credentials for outbound email delivery.
2. Supply Google OAuth client ID/secret and production redirect configuration.
3. Supply a live malware-scanning provider URL and credential.
4. Supply production PostgreSQL, Redis, object storage, domain/DNS, and deployment authorization.
5. Run production Redis/API/worker restart and database restore drills after credentials are available.
