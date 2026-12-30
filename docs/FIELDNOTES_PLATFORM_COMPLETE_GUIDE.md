# THANATOS: Complete Platform Guide

## Purpose

THANATOS is a public editorial and intellectual discovery platform connected to an authenticated research and publishing workspace. It supports independent journalism, investigative research, long-form articles, disciplines, topics, publications, authors, source organization, private notes, timelines, editorial review, publishing, reader bookmarks, follows, and notifications.

## Two environments

### Public environment

The public environment is accessible without a session. It publishes only explicitly public article fields and public taxonomy relationships.

Primary routes:

- `/` — editorial homepage
- `/discover` — filterable public discovery
- `/search` — public search across articles, topics, publications, and authors
- `/disciplines` — discipline library
- `/disciplines/:slug` — discipline archive
- `/sections` and `/sections/:section` — editorial sections
- `/topics` and `/topics/:topic` — topic directories and archives
- `/publications` and `/publications/:slug` — publication directory and publication archives
- `/authors/:username` — public author profiles
- `/article/:publicationSlug/:articleSlug` — published article reading
- `/investigations` — public product/investigation information
- `/signin`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password` — authentication
- `/notifications`, `/reader/bookmarks` — authenticated reader features

### Private environment

Private routes use the workspace shell and require a valid HttpOnly session. They never share private source fields through public discovery.

Primary routes:

- `/studio` — workspace overview
- `/studio/search` — authorized private search
- `/studio/investigations/:id` — investigation workspace
- `/studio/sources` — source library
- `/studio/documents` — private document library
- `/studio/notes` — research notes
- `/studio/timeline` — chronological records
- `/studio/articles/:id` — article editor
- `/studio/articles/:id/preview` — private preview
- `/studio/submissions` — submitted article tracking
- `/editorial` — incoming editorial reviews
- `/settings` — profile, password, sessions, private-key recovery, and publication settings

## Authentication

### Email/password

THANATOS supports registration with name, email, username, and bcrypt-hashed password. Passwords require at least 12 characters for registration and password-change flows.

Registration creates an unverified account. Verification and reset tokens are cryptographically random, stored only as hashes, single-use, and expire after 30 minutes.

Login creates a database-backed session with a JWT that contains the user ID, session version, and token ID. The session cookie is HttpOnly, `SameSite=Lax`, and Secure in production. Protected APIs verify both the cookie and live session record.

Password reset revokes existing sessions, invalidates reset and verification tokens, and increments the session version. Changing a password while authenticated also revokes sessions and requires sign-in again.

### Google OAuth

Google sign-in uses an OAuth state cookie, verified Google email claims, and session creation. The callback refuses unverified Google email claims and prevents implicit linking to an existing password account.

### Account settings

The account settings screen supports profile updates, active sessions and revocation, password change, private-key backup export/import, publication members and ownership transfer, and account deletion boundaries. Account exports include readable account-owned article/research data; ZIP exports include cleared uploaded source files, are encrypted in private storage, can be downloaded again for 24 hours, and expose a SHA-256 checksum. GitHub login and linking use the GitHub account subject; email matching never silently links accounts, and login requires an explicitly authorized, verified primary email.

## Email infrastructure

The email adapter supports:

- Resend over HTTPS when `RESEND_API_KEY` is configured.
- SMTP/Nodemailer as the fallback/alternate transport.
- Verification email.
- Verification resend.
- Password reset.
- Password reset resend.
- Password-change confirmation.
- Submission, review decision, and reviewer assignment editorial email.

Required SMTP variables:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`
- `EMAIL_FROM_NAME`

Optional Resend variable:

- `RESEND_API_KEY`

When neither a Resend key nor complete SMTP settings is configured, email sends fail explicitly and are logged without secrets or token values. The system never claims email delivery without a provider response.

## Investigations

An investigation is the central private research workspace. It has:

- Title and description
- Status
- Owner
- Members
- Sources
- Research notes
- Timeline events
- Related articles
- Activity history

Authorized members can access investigation resources according to server-side membership. Membership is not inherited from publication membership.

Investigation owners can add, change, or remove members. Supported roles are owner, editor, contributor, and reader. The API prevents assigning another owner through ordinary member creation and prevents removing the owner this way.

## Sources

A source record contains:

- Title
- Source type
- Review status
- URL
- Publisher
- Author
- Publication date
- Collection date
- Private description
- Investigation relationships
- Files
- Private article-reference relationships

Private source titles, URLs, descriptions, and metadata are never returned by public article, publication, topic, author, or search endpoints.

## Research notes

Research notes have a title, content, author, investigation, visibility, creation date, and modification date.

Notes can be stored normally using existing server-side encryption fields or optionally encrypted in the browser with AES-GCM.

For browser E2E notes:

- The browser holds an IndexedDB AES-GCM key.
- Ciphertext and nonce are stored in PostgreSQL.
- The server does not receive note plaintext.
- Title encryption remains server-side.
- Cross-device recovery uses a passphrase-derived key backup.
- Losing the passphrase and browser key may make encrypted note content unrecoverable.

## Documents

Uploads are buffered in memory, validated for supported type and signature, encrypted before private storage, and stored by object-storage key metadata in PostgreSQL.

Supported types:

- PDF
- JPEG
- PNG
- WebP
- Plain text
- CSV
- Markdown
- HTML
- RTF
- DOCX
- PPTX
- XLSX
- ODT / ODP / ODS
- EPUB

Uploads have a scan state:

- `UNAVAILABLE` — provider not configured
- `PENDING` — provider work in progress
- `CLEARED` — provider verified no threat
- `REJECTED` — provider detected or rejected the file
- `FAILED` — provider or delivery failure

Uncleared files cannot be downloaded. `FAILED` and `UNAVAILABLE` are explicit, not success states.

After a file clears scanning, a BullMQ worker extracts text from supported document formats. Extracted text remains application-encrypted; private search uses a keyed token index and only returns authorized matches. The current index limit is 100,000 characters per file. Image OCR and legacy binary Office formats such as `.doc`, `.xls`, and `.ppt` are not supported; scanned PDFs may have no searchable text.

## Malware provider integration

Set `MALWARE_SCAN_URL` and optionally `MALWARE_SCAN_TOKEN`. The API sends multipart form data as `file` and expects a JSON result in one of these forms:

- `{"state":"CLEARED"}`
- `{"state":"REJECTED"}`
- `{"status":"clean"}`
- `{"status":"malicious"}`

The provider can be retried with the rescan endpoint. Live provider credentials and a verified production endpoint are required for production malware protection.

## Article writing

The TipTap editor supports:

- Paragraphs
- Headings
- Bold and italic
- Lists
- Links
- Blockquotes
- Code blocks
- Images
- Tables

Article fields include title, subtitle, excerpt, body, section, format, topics, publication, investigation, status, published date, and scheduled date.

Autosave sends `updatedAt` with updates. The API compares it with the server revision and returns HTTP 409 for stale saves. The UI does not silently overwrite a newer server revision.

## Publishing workflow

Supported states:

- Draft
- Submitted
- In review
- Revision requested
- Approved
- Scheduled
- Published
- Archived

The server requires publication membership for publishing and scheduling. An article must be approved before publication or scheduling.

Scheduled articles are queued in BullMQ. The worker calls the authenticated internal scheduling endpoint. The API publishes only when the scheduled time has arrived and uses status checks plus idempotent submission updates and version creation to prevent duplicate publication.

## Editorial workflow

Publication owners and editors can:

- Review submissions
- Assign reviewers who are publication owners or editors
- Add review comments
- Request revisions
- Approve or reject work
- Publish approved work
- Schedule approved work
- Unpublish work to archived state

All transitions are enforced by server-side publication membership checks.

## Reader features

Authenticated readers can:

- Bookmark published articles
- Like and repost public articles
- Follow authors
- Follow publications
- Follow topics
- Read a personalized feed of published work from followed authors, publications, and topics
- See reposted work in the feed when a followed author shares it
- Join article discussions and remove their own comments
- Retrieve saved articles
- Retrieve followed entities
- View notifications
- Mark notifications read

Database uniqueness prevents duplicate follow, bookmark, like, and repost relationships. Public personal-account posts can be published without a publication and appear in the public feed with their section and topic metadata.

Article covers and inline illustrations are uploaded as files from the editor; public image access is limited to cleared media attached to published public work. Readers can view public comments without signing in, while posting requires authentication and is rate-limited.

## Search

Public search only queries published articles and published-taxonomy entities. Private search is authenticated and only returns investigations, sources, and articles that belong to or are authorized for the current user.

Public search result types:

- Articles
- Topics
- Publications
- Authors

Private search result types:

- Investigations
- Sources
- Articles

## API base

The API is mounted at `/api/v1`.

Examples:

- `GET /api/v1/public/articles`
- `GET /api/v1/public/articles/:id/comments`
- `GET /api/v1/reader/feed`
- `GET /api/v1/reader/reactions?ids=<comma-separated-article-ids>`
- `POST /api/v1/articles/:id/comments`
- `DELETE /api/v1/articles/:id/comments/:commentId`
- `POST` / `DELETE /api/v1/articles/:id/like`
- `POST` / `DELETE /api/v1/articles/:id/repost`
- `POST /api/v1/media/articles/:articleId/cover` (multipart file upload)
- `GET /api/v1/public/search?q=history`
- `GET /api/v1/private/search?q=records`
- `GET /api/v1/investigations`
- `GET /api/v1/investigations/:id/activity`
- `GET /api/v1/notifications`
- `POST /api/v1/articles/:id/bookmark`

Public endpoints never return drafts or private source fields.

## Data model

Core persisted domains:

- User and sessions
- Verification and reset tokens
- Publications and publication memberships
- Investigations and investigation memberships
- Sources and source files
- Research notes
- Timeline entries
- Investigation activity
- Articles and article versions
- Article references
- Topics
- Submissions
- Review comments
- Corrections
- Article bookmarks
- Article likes, reposts, and reader comments
- Feed event outbox
- Author, publication, and topic follows
- Notifications

## Security boundaries

- Authentication and authorization are API-side.
- Private routes are protected by proxy cookie presence and API authentication.
- Investigation access is checked by membership.
- Publication management is checked by publication role.
- Article editing is checked by ownership and article state.
- Public articles are filtered to published records.
- Public source fields are not returned.
- Private files require authenticated authorization and cleared scan state.
- API input is validated with Zod.
- Passwords use bcrypt with cost 12.
- Session secrets and encryption keys must be strong, unique production secrets.

## Local development

Requirements:

- Node.js 20+
- Docker with Compose

Commands:

```sh
npm run dev:infra
npm run db:migrate
npm run dev
```

Validation commands:

```sh
npm run db:generate
npm run typecheck
npm run lint -w @thanatos/web
npm test
npm run test:e2e
npm run build
```

## Browser E2E

Playwright runs desktop and mobile projects. Public and unauthorized private-route cases run without credentials. The authenticated journey requires:

- `THANATOS_E2E_EMAIL`
- `THANATOS_E2E_PASSWORD`

The authenticated desktop journey verifies login, workspace access, documents, and AES-GCM key export/import.

## Production configuration

Required production variables include:

- `NODE_ENV=production`
- `APP_URL`
- `WEB_ORIGIN`
- `NEXT_PUBLIC_API_URL`
- `DATABASE_URL`
- `MIGRATION_DATABASE_URL`
- `REDIS_URL`
- `JWT_SECRET`
- `SESSION_SECRET`
- `ENCRYPTION_KEY`
- SMTP or Resend settings
- Google OAuth settings
- private object storage settings
- optional malware scan provider settings

Production sessions require HTTPS. Cookies are marked Secure only when `NODE_ENV=production`.

## Deployment services

Recommended services:

- Next.js web deployment
- Express API deployment
- Independent BullMQ worker deployment
- Managed PostgreSQL
- Managed Redis
- S3-compatible private object storage
- Transactional email provider
- Malware scanning provider
- Apache Kafka for public feed events

Database migrations must run once during controlled deployment. API and worker must share `JWT_SECRET` and Redis configuration.

The worker forwards public publish/like/repost/comment metadata from the transactional outbox to Kafka topic `fieldnotes.feed.events`. Delivery is at-least-once; consumers deduplicate by event ID. Never include private article content, source metadata, or plaintext messages in this topic.

End-to-end encrypted direct messaging is not implemented yet. Research-note encryption is not a substitute for a verified chat protocol; do not use this deployment for confidential source communications until a maintained E2EE chat client, device verification, and encrypted recovery flow have been completed and tested.

## Verification status

Implemented and locally verified:

- Authentication and sessions
- Email/password registration and reset flows
- Email templates and Resend/SMTP adapters
- Private and public route separation
- Article editor and publishing
- Scheduled publishing and idempotency
- Worker restart recovery
- Malware provider scan boundary
- Browser key backup and import
- Desktop Playwright authenticated journey
- Public and private mobile/desktop smoke coverage

Still requiring external configuration or production infrastructure:

- Live SMTP or Resend delivery credentials
- Verified Google OAuth production credentials
- Live malware provider credentials
- Staging/production DNS and deployment authorization
- Production database restore drill
- Production Redis retention and worker restart drill
