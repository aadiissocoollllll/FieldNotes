# PLATFORM RECONSTRUCTION AUDIT

Date: 2027-01-01 · Repository: `/workspaces/FieldNotes` · Branch: `main`

## Scope & Root Causes Identified
1. **Conflicting CSS layers**: Legacy `apps/web/src/app/styles.css` (4,407 lines before consolidation) declared duplicate `:root`, bare `html`/`body`, `.hero*`, `.site-header`, `.site-footer`, `.main-nav`, `.header-actions`, `.button`, `.eyebrow`, and `.auth-*` rules alongside modular `src/styles/*.css`.
2. **Hard-coded colors & font aliases**: 725 hex occurrences outside `tokens.css` and 115 non-canonical `font-family` alias references plus 244 shorthand `font:` rules using deprecated `--serif`/`--sans`/`--mono`.
3. **Broken public/private boundary on `/editorial`**: `apps/web/src/proxy.ts` matched `/editorial/:path*`, redirecting signed-out visitors away from the public `/editorial` page; `ApplicationShell` also hid the footer on `/editorial`.
4. **Disconnected redirect destinations**: `/editorial/reviews` redirected to public `/editorial` instead of `/editorial-desk`; `/dashboard/*`, `/bookmarks`, `/library` lacked `WorkspaceSidebar`; client auth redirects dropped `?next=`.
5. **Auth recovery styling drift**: `/forgot-password`, `/reset-password`, and `/verify-email` used bare unstyled labels instead of the reconstructed split architectural `.auth-page` shell.
6. **Missing semantic tokens & metadata**: 9 server routes lacked explicit `metadata` / `generateMetadata`.

## Fixes Applied
- Consolidated `tokens.css` as the **single `:root` source** (118 semantic tokens across light and dark modes).
- Removed 367 conflicting legacy rules from `styles.css`; eliminated **all** hard-coded `#hex` outside `tokens.css`, **all** non-canonical `font-family` declarations, **all** deprecated `var(--serif|--sans|--mono|--font-editorial-*|--font-interface|--font-technical)` references, and **all** unguarded `1fr` grid tracks.
- Fixed `proxy.ts`, `application-shell.tsx`, `editorial/reviews/page.tsx`, and hardened `safeRelativeHref` in `lib/links.ts`.
- Rebuilt `/forgot-password`, `/reset-password`, `/verify-email`, `/dashboard/*`, `/reader/bookmarks`, `/write`, and `/studio/articles/[id]/preview` to share one architectural shell, `?next=` redirect preservation, error/retry states, and dark-mode parity.
- Added `.toolbar-sep` control grouping in `rich-text-editor.tsx` and explicit `metadata` to all 9 previously untitled server routes.
- Updated `error.tsx` to canonical tokens (`--font-mono`, `--ink-muted`).

## Honest Blockers
- **Live DB/Redis runtime**: Docker is installed, but no live PostgreSQL/Redis `.env` configuration is provisioned in this container. API build/tests run with placeholder `DATABASE_URL` or unit-test scope where DB is not required.
- **Operator legal/contact facts**: Legal entity name, jurisdiction, registered address, PGP key, and support inbox remain explicitly marked `Status: Draft — pending operator confirmation`.
- **Terms acceptance persistence**: Enforced client-side on `/signin`; backend `/auth/register` does not yet persist a `termsAcceptedAt` timestamp column.
