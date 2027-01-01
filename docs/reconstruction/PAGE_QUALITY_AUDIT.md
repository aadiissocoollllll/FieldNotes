# PAGE QUALITY AUDIT

## Public Surface
- **/** (Homepage): Rebuilt hero (`56px`, 2 lines, `Source Serif 4`), 4 `<img>` plates with SVG fallback (`FIG.01–04`), 4/2/1 domain strip, Learn THANATOS 6-card handbook strip, latest reporting/research/publications/topics, manifesto, closing CTA.
- **/overview, /features, /research, /editorial, /publications, /about, /mission, /approach, /contact, /trust, /authors, /topics, /sections**: Institutional editorial heroes, balanced headlines, equal-height card grids with pinned footers, honest status notices. `/editorial` unblocked in `proxy.ts` and footer restored in `ApplicationShell`.
- **/discover, /explore, /following, /feed**: Added explicit route `metadata` exports; filterable feed cards and empty states.
- **/disciplines, /disciplines/[slug]**: Added explicit route `metadata` / `generateMetadata`; container containment rules added in `editorial.css`.
- **/developers, /developers/[...section]**: 2-column responsive reference grid (`minmax(0, 1fr)`), wrapped paths, single-numbering in `InformationSections`.
- **/docs, /docs/getting-started, /docs/tutorials, /docs/tutorials/publishing, /docs/account, /docs/troubleshooting**: Persistent `DocsShell` sidebar, TOC, prev/next, tables, callouts, zero undefined tokens.
- **/legal, /legal/[document], /standards/editorial**: `LegalDocumentShell` suppresses duplicate eyebrow numbering when heading starts with `^\d+\.`; Terms (21 sections) and Privacy (21 sections) carry explicit Draft status banners.
- **/signin, /forgot-password, /reset-password, /verify-email**: Unified two-column architectural `.auth-page` shell, `48px` inputs, autofill override, mono labels, custom Terms checkbox on `/signin`, clear missing-token alert on `/reset-password`.

## Private Workspace Surface
- **/studio, /studio/[collection], /studio/articles/[id], /studio/articles/[id]/preview**: `?next=` preserved on 401/unauthenticated redirect; unified template picker, sanitized preview page matching editorial typography, toolbar separators.
- **/dashboard, /dashboard/drafts, /dashboard/publications, /dashboard/analytics**: Rebuilt with `WorkspaceSidebar`, `.workspace-topline`, `.workspace-welcome`, loading skeletons, error+retry, and dashed empty states.
- **/bookmarks, /library (`/reader/bookmarks`)**: Rebuilt with `WorkspaceSidebar`, optimistic remove with rollback on API error, error+retry, canonical `lib/links.ts` helpers.
- **/write**: Preserves `?next=/write` and displays an honest error state with Studio link if draft creation fails.
- **/profile**: Preserves `?next=/profile` and routes private accounts directly to `/settings/privacy`.
