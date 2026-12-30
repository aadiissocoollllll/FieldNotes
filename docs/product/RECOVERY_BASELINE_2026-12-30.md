# THANATOS Recovery Baseline

Baseline captured 2026-12-30 from commit `29f966a89f56c658a90f4065cbfe7e2cc4c8d18ba4078e3f5ecb997638d8b923`.

## Current repository state

- The worktree is on `main` at the same commit as `origin/main`.
- `apps/web/test-results/` is untracked existing browser evidence; preserve it.
- The repository contains a Next.js App Router web app, an Express API, Prisma/PostgreSQL persistence, Redis/BullMQ, and a separate worker package.
- The web app has 49 explicit `page.tsx` route files. The API has dedicated auth, file, investigation and platform route modules.
- The latest API and Web production deployments are READY. Recent production checks established working API health/readiness, database and Redis connectivity, same-origin API proxying, Google OAuth session creation, and logout revocation. Those checks do not certify the rest of the product.

## Observed product baseline

### Identity and account

- The previous production recovery verified Google OAuth in a real browser and same-origin session retrieval/revocation.
- GitHub initiation redirects to GitHub; a complete GitHub callback/account-linking flow has not been verified.
- A focused authentication security review is in progress. Findings are intentionally not pre-judged here.
- The Playwright authenticated journey requires `FIELDNOTES_E2E_EMAIL` and `FIELDNOTES_E2E_PASSWORD`; it also exports/imports a recovery-key backup, so it must use a dedicated test account.
- Production email delivery and the full registration, verification, reset and email-change journeys have not been verified.

### Research documents, evidence and media

- Private source-file upload, download, deletion and rescan API routes exist. Uploads are attached to investigation sources; the API validates MIME/signature, encrypts stored bytes, applies malware-scan state, and checks access before download.
- `/studio/documents` lists files attached to sources; it has no standalone research-document creation or upload control.
- The article editor uses TipTap, but its image control prompts for an HTTP(S) URL. It does not upload an image.
- Account settings exposes profile and cover image URL fields, not image-file upload controls.
- Production object-storage connectivity and scanner outcomes have not been verified.

### Navigation, search and interactions

- Public navigation is in `header.tsx`; private navigation is a static workspace sidebar. The visible workspace links cover overview, private search, investigations, projects, sources, documents, references, notes, timeline, articles, submissions and editorial.
- There is no single global command/search palette, recent-resources view or saved-resource view in the inspected navigation components.
- Public search and private search API routes exist; the private search route must be checked against the auth audit and tested for per-user authorization.
- Existing product documentation is inconsistent with source: the current audit says the editor is a textarea and public search is absent, while the repository contains TipTap and public search routes. Documentation needs reconciliation after implementation.

### Performance baseline

One browser run against production measured navigation events (`load` wait condition; milliseconds):

| Route | HTTP | TTFB | DOMContentLoaded | Load |
|---|---:|---:|---:|---:|
| `/` | 200 | 44 | 66 | 77 |
| `/discover` | 200 | 25 | 469 | 510 |
| `/search` | 200 | 28 | 664 | 687 |
| `/publications` | 200 | 27 | 484 | 484 |

These measurements do not include complete authenticated workflows or systematically attribute client-side API/data hydration time. They do not reproduce the reported ten-second delay, so API waterfalls, slow requests, database timings and route-transition behavior remain to be measured before optimization.

## Prioritized implementation plan

Work in this order, preserving the current architecture and existing private-file protections:

1. **Identity and security:** finish the focused audit; correct any verified OAuth/account-takeover, token, session, email-change or object-authorization defects. Do not weaken checks or merge identities by email.
2. **Security tests:** add focused regression tests for the confirmed defects and cross-user access boundaries. Separate mocked-provider tests from real-provider checks.
3. **Navigation inventory:** map every actual route, role, link and action; remove dead destinations and make desktop/mobile navigation coherent and keyboard accessible.
4. **Global search:** extend the existing real database search rather than introducing static results; enforce visibility and authorization on the server.
5. **Core interactions and evidence:** inventory controls; implement standalone research documents/evidence only against real persisted models and storage. Add safe article/profile/cover image uploads using an explicit public/private storage policy. Do not expose confidential evidence as public media.
6. **Email/account workflows:** verify configured provider and delivery without printing secrets; complete registration verification, password reset and email-change flows with one-time tokens, explicit status/errors and tests.
7. **Performance:** capture API and data-hydration timings, correlate requests, identify the actual slow stages, then optimize and repeat the same measurements.
8. **Experience refinement:** improve responsive workflows and controls only after security, persistence and performance behavior is established.
9. **Acceptance:** run reproducible desktop/mobile browser journeys with a dedicated test account; record exact passes/skips and external blockers. Never use production user data for destructive tests.
10. **Documentation and final report:** reconcile stale status docs and classify each result as locally tested, real-provider tested, browser verified, production verified, blocked, or not implemented.

## Explicit constraints and blockers

- No SMTP message, verification link or production storage object is claimed verified by this baseline.
- A worker deployment was previously deferred. Do not provision paid/continuous worker infrastructure without renewed authorization.
- Export/deletion durability and the full product inventory remain out of scope for any completion claim until implemented and exercised end to end.

## Execution update

### Production evidence collected before this change set

- The production API alias belongs to Vercel project `field-notes`; the live production deployment served commit `29f966a89f56c658a90f4065cbfe7e2cc4c8d18ba4078e3f5ecb997638d8b923`.
- Direct API `/health`, direct `/api/v1/auth/providers`, and the Web same-origin `/api/v1/auth/providers` returned HTTP 200. Health reported database and Redis healthy. Provider discovery reported Google and GitHub enabled and IEEE disabled.
- OAuth redirect environment values use the Web origin and `/api/v1/auth/<provider>/callback`. SMTP and S3 variable names are present in API production metadata; values were not decrypted. This does not prove SMTP delivery or object-storage access.
- The API production environment does not list `MALWARE_SCAN_URL` or `MALWARE_SCAN_TOKEN`. Local SMTP, scanner and browser-test credentials are absent. Evidence files may be stored but are not downloadable until scanning clears them; new image uploads now fail closed until a scanner is configured.

### Changes and local verification

- Authentication security review found that signed OAuth state was not browser-bound. Google, GitHub and IEEE login/link initiation now set a provider-specific host-only `HttpOnly; SameSite=Lax` cookie scoped to `/api/v1/auth`; callbacks require it to match the signed JWT and clear it. Regression coverage rejects missing, mismatched and provider-mismatched state.
- The documents workspace now uploads and deletes private evidence through the existing source-scoped encrypted-storage API; no duplicate document model was introduced.
- Article and profile image upload routes and UI were added. They accept only JPEG, PNG and WebP, require server-side scan clearance, keep object storage private, and expose images only when referenced by an explicitly public article/profile or to the owning user. Additive Prisma migration `20261230020000_media_assets` is included.
- API build passed. Web TypeScript check, lint, and production build passed. API suite: 18 tests total, 16 passed, 0 failed, 2 skipped. The skipped authentication and platform integration suites require `AUTH_TEST_DATABASE_URL`.
- OAuth security and media visibility/signature tests passed locally. These are not live provider, storage, or production deployment verification.

### Still blocked or outstanding

- The code changes above have not yet been deployed at the time of this update. Production OAuth cookie behavior, migration application, uploads, storage, and email remain unverified.
- SMTP variable names exist in Vercel, but no live send or inbox receipt was verified. The SMTP smoke test can only send to the configured sender inbox, and no inbox access is available here.
- IEEE is not configured. Actual OAuth login/link callbacks for Google and GitHub have not been repeated against this change set.
- Browser credentials and a disposable integration database are unavailable. Authenticated Playwright journeys and the two API integration suites remain skipped.
- Persistent worker deployment, durable export/deletion execution, global search/navigation work, and the full product feature inventory remain incomplete.
