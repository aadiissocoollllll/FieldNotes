# Product Audit

Status: Initial Phase 0 audit. This document distinguishes repository evidence from live production verification.

## Audit method

The audit is based on repository structure, route declarations, Prisma schema, API mounts, tests and Vercel deployment metadata. It does not treat a page or button as implemented unless the API and database behavior are identifiable.

## Status scale

1. Implemented and verified
2. Implemented but broken
3. Partially implemented
4. UI-only or fake implementation
5. Missing
6. Planned

## Infrastructure

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Next.js web application | 1 — Implemented and verified locally | The web workspace type-checks and builds with explicit local API/site URLs. Runtime still depends on correctly configured API and site variables. |
| Express API | 1 — Production deployment READY | The production build completed on commit `0d2caf7`; its build runs Prisma generation and TypeScript compilation without database migrations. Production `/live` and `/ready` return HTTP 200, and readiness reports PostgreSQL and Redis healthy. |
| Prisma/PostgreSQL | 2 — Production reachable; workflow coverage incomplete | The additive support migration `20261230190000_support_tickets` was applied once on the approved release path. Full authenticated database-backed support and broader workflow tests remain pending. |
| Redis/BullMQ worker | 3 — Partially implemented | Queue, worker and health code exist. Persistent worker deployment and live Redis connectivity require verification. |
| Vercel frontend project `field-notes-ydnb` | 1 — Production deployment READY | Commit `0d2caf7` is deployed. The root, Help Centre, Support, Mission, and Approach routes returned HTTP 200; the `/api/v1/public/sections` rewrite also returned HTTP 200. |
| Vercel Express project `field-notes` | 1 — Production deployment READY | Commit `0d2caf7` is deployed. `/live` and `/ready` returned HTTP 200, readiness reported database and Redis healthy, and the unauthenticated support-ticket endpoint correctly returned HTTP 401. |
| Persistent worker hosting | 3 — Not verified | The linked Vercel project inventory did not include a worker project. The support outbox poller and other persistent jobs require a separately hosted worker. |

## Authentication

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Password registration and login | 3 — Partially implemented | Registration, verification and reset code exists. Live email delivery and production registration policy require verification. |
| Google OAuth | 3 — Partially implemented | State-binding and identity tests pass locally. Live provider callback, issuer, audience and account-linking behavior require production checks. |
| GitHub OAuth | 3 — Partially implemented | Identity service exists and primary-email behavior is tested. Live callback configuration requires verification. |
| Session and cookie handling | 3 — Partially implemented | HttpOnly server sessions exist. Live cookie Domain, Secure, SameSite and callback origin behavior require deployment verification. |

## Writing and publishing

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Article routes and rich-text editor | 3 — Partially implemented | Tiptap-based editor includes headings, bold, italic, underline, strike, inline code, blockquotes, lists, tasks, text alignment, code blocks, links, images and tables. End-to-end persistence and all node render paths require browser tests. |
| Draft and published separation | 3 — Partially implemented | Article status and public query logic exist; live public/preview behavior must be checked against data. |
| Publication submission and review | 3 — Partially implemented | Publication membership and review routes exist. Role behavior and browser workflows remain to be verified. |
| Revisions and corrections | 3 — Partially implemented | Version and correction models/routes exist. Revision history rendering and behavior need end-to-end verification. |

## Research and social features

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Private investigations and sources | 3 — Partially implemented | API and UI routes exist with server-side membership checks. Live isolation and attachment behavior require tests. |
| Profiles | 3 — Partially implemented | Public profile and settings surfaces exist. Privacy settings require end-to-end verification. |
| Following, likes and bookmarks | 3 — Partially implemented | Data models and UI/API surfaces may exist. Completion is not verified without database-backed browser tests. |
| Comments | 3 — Partially implemented | Comment components/API routes exist. Moderation and threaded behavior require verification. |
| Messaging and conversations | 3 — Partially implemented | Prisma conversation, participant and encrypted message models plus participant-authorized API/UI routes now exist. Live migration, delivery, read-state and browser testing remain required. |
| Notification preferences | 3 — Partially implemented | Notification routes and model fields exist. Delivery and preference behavior require live verification. |

## Support

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Ticket and conversation persistence | 2 — Deployed; authenticated database verification pending | Prisma models and the additive support migration are deployed. Isolated database integration tests are available but have not been run in this environment. |
| Requester and staff authorization | 3 — Implemented; database-backed verification pending | Requester queries are scoped by account ID; staff access uses the `SUPPORT_STAFF_EMAILS` allowlist. Integration tests require an isolated PostgreSQL database and Redis. |
| Email notifications | 2 — Implemented but operationally blocked/unverified | A transactional outbox, provider integration, retry handling, and worker poller are implemented. The linked environment inventory did not show `SUPPORT_EMAIL` or `SUPPORT_STAFF_EMAILS`; secret values were not inspected. No worker project was listed, and provider acceptance/inbox delivery were not tested. |

## Public and documentation pages

| Area | Classification | Evidence and remaining work |
|---|---|---|
| Documentation and developer routes | 3 — Partially implemented | Documentation pages include product and workflow guides, search, table of contents, metadata and contextual navigation. Accuracy and accessibility still require route-by-route verification. |
| Legal and governance routes | 3 — Partially implemented; all draft | Route pages exist, but operator identity, jurisdiction, service facts and legal approval are unresolved. |
| Footer and sitemap | 3 — Partially implemented | Footer links include real routes. Sitemap includes public information pages, excluding draft/coming-soon status. |
| Marketing and public website | 3 — Partially implemented | Public discovery and studio pages exist. Complete route content and real-data populations require audit. |

## Immediate blockers

1. Support email is not operationally verified: support mailbox/staff variables were absent, provider delivery was not tested, and no persistent worker project was listed.
2. The API project's database and Redis variables are assigned to Preview as well as Production. Preview API testing is unsafe until separate preview resources are configured.
3. Live database-backed integration tests are not runnable until isolated PostgreSQL and Redis test services are available.
4. Documentation and policy content is not legally effective and must not be presented as adopted.
5. Public API SDK/webhook capabilities remain unimplemented and must not be represented as shipped.
