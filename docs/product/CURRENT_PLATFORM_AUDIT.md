# FIELDNOTES Current Platform Audit

Audit date: 2026-12-29

## Product source of truth

`FIELDNOTES.pdf` was successfully read and summarized in `FIELDNOTES_PRODUCT_OVERVIEW.md`.

## What exists and works

- Next.js App Router web application with public and authenticated routes.
- Express API under `/api/v1`.
- PostgreSQL/Prisma persistence with migrations.
- Redis and BullMQ worker package.
- Email/password and Google identity paths.
- HttpOnly session-cookie authentication.
- Public article discovery, filters, pagination, article detail, topics, publications, and author profile endpoints.
- Investigation CRUD, source creation, private notes, timeline events, file uploads, and private file download/delete.
- Article creation, editing, autosave in the browser, submissions, review comments, approval/revision transitions, publish/unpublish, versions, references, and correction creation.
- Publication creation and member management endpoints.
- RSS, robots, and sitemap endpoints.
- Basic private and public shells, theme persistence, and responsive CSS.

## Broken or inconsistent areas

- Public and private environments are not fully isolated in layout: the public header and footer appeared on private routes.
- The workspace used route-specific sidebar markup instead of one reusable shell.
- Public navigation is crowded and omits a clear editorial hierarchy in some breakpoints.
- The public homepage is visually functional but includes a decorative hero that could be more editorial.
- The editor is a plain textarea rather than a structured rich-text document editor.
- Article autosave creates no explicit server-confirmed conflict or revision handling beyond the current save response.
- Several information-page links are explanatory and may represent only current or draft capabilities.
- The CSS is a large monolithic stylesheet with scattered overrides and duplicate shell rules.
- Mobile behavior exists but should be visually verified across the application.
- Dark mode has broad overrides, but component coverage and contrast should be tested systematically.

## Incomplete areas

- Rich-text/Markdown document representation
- Inline claim-to-source selection
- Reviewer assignment UI
- Scheduling UI
- Public bookmarks and follows
- Notifications and global search
- Investigation member and share management UI
- Complete source-library route
- Standalone research notes and timeline routes
- Publication settings and member management UI
- Article preview route/UI
- Public search endpoint/UI
- Structured loading, error, and empty states are uneven between pages
- Malware scanning

## Backend capabilities requiring UI work

- Investigation source associations and private file management
- Article references and public citation fields
- Submission history and review comments
- Correction endpoints
- Publication member roles and ownership transfer
- Publication policies
- Article versions

## Backend gaps versus product specification

- No notification persistence or delivery queue surface
- No bookmark/follow reader models
- No investigation objective/tags/activity/role-specific model
- No standalone annotations model
- No claim text/source relationship model
- No correction category-specific previous/new version fields
- No reviewer-assignment route in the main UI
- No publication scheduling fields
- No public search endpoint implemented
- No public series model

## Preserve

- Existing authentication and server-side authorization
- Existing encrypted investigation fields and private file handling
- Existing public discovery and public-field allowlisting
- Existing article publishing state machine
- Existing article version and correction support
- Existing migrations and data relationships

## Redesign

- Application shell and navigation
- Information architecture
- Shared design tokens and component inventory
- Public homepage editorial composition
- Workspace overview and deep-page navigation
- Article editor chrome and save states
- Source and timeline presentation
- Footer and route information architecture

## Security concern

Tracked `.env.example` contained deployment credentials and private service values. It has been sanitized to placeholders. Existing real secrets in any deployed environment or secret history must be rotated through their providers.