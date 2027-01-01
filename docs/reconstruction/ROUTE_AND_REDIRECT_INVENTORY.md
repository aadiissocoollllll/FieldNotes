# ROUTE AND REDIRECT INVENTORY

Generated directly from `apps/web/src/app/**/page.tsx` (135 routes discovered).

## Middleware / Proxy Protection (`apps/web/src/proxy.ts`)
- Guards cookie `fieldnotes_session` and redirects unauthenticated requests to `/signin?next=<encoded path+query>`.
- **Fixed defect**: Previously `/editorial/:path*` intercepted the **public** `/editorial` route. Replaced with explicit `/editorial/members`, `/editorial/reviews`, `/editorial/submissions` matchers plus `/dashboard`, `/write`, `/profile`, `/bookmarks`, `/library`, `/feed`.

## Next.js Config Permanent Redirects (`apps/web/next.config.ts`)
- `/editorial-workflow` → `/publishing` (permanent)
- `/getting-started` → `/docs/getting-started` (permanent)
- `/legal/security-disclosure` → `/legal/security` (permanent)
- `/stories` → `/editorial` (permanent)
- `/stories/:slug` → `/articles/:slug` (permanent)
- `/stories/:slug/:storySlug` → `/article/:slug/:storySlug` (permanent)

## Page-Level Redirects
- `/article` → `/articles`
- `/signup` → `/signin?create=1`
- `/editorial/members` → `/settings`
- `/editorial/reviews` → `/editorial-desk` (fixed: previously pointed to public `/editorial`)
- `/editorial/submissions` → `/editorial-desk`
- `/publications/[slug]/[articleSlug]` → `/article/[slug]/[articleSlug]`
- `/write/[draftId]` → `/studio/articles/[draftId]`

## Complete Discovered Route Table (135 routes)

| Route | Access | Render | Layout / Shell | Redirect | Primary APIs | Lines |
| --- | --- | --- | --- | --- | --- | ---: |
| `/` | Public | Server | ApplicationShell | — | `—` | 235 |
| `/[...slug]` | Public | Server | ApplicationShell | — | `—` | 59 |
| `/about` | Public | Server | ApplicationShell | — | `—` | 50 |
| `/accessibility` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/ai-editorial-policy` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/approach` | Public | Server | ApplicationShell | — | `—` | 85 |
| `/article` | Public | Server | Redirect | /articles | `—` | 5 |
| `/article/[publicationSlug]/[articleSlug]` | Public | Server | ApplicationShell | — | `—` | 277 |
| `/articles` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/articles/[slug]` | Public | Server | ApplicationShell | — | `—` | 14 |
| `/author-guidelines` | Public | Server | ApplicationShell | — | `—` | 13 |
| `/authors` | Public | Server | ApplicationShell | — | `—` | 63 |
| `/authors/[username]` | Public | Client | ApplicationShell | — | `/public/authors/${encodeURIComponent` | 150 |
| `/bookmarks` | Private | Client | ApplicationShell | — | `—` | 7 |
| `/briefs` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/case-studies` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/changelog` | Public | Server | ApplicationShell | — | `—` | 56 |
| `/community-guidelines` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/conflicts-of-interest` | Public | Server | ApplicationShell | — | `—` | 10 |
| `/contact` | Public | Server | ApplicationShell | — | `—` | 48 |
| `/content/[slug]` | Public | Server | ApplicationShell | — | `—` | 132 |
| `/cookie-policy` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/copyright` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/corrections-policy` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/dashboard` | Private | Client | WorkspaceSidebar | — | `/dashboard` | 113 |
| `/dashboard/analytics` | Private | Client | WorkspaceSidebar | — | `/dashboard` | 65 |
| `/dashboard/drafts` | Private | Client | WorkspaceSidebar | — | `/articles` | 79 |
| `/dashboard/publications` | Private | Client | WorkspaceSidebar | — | `/publications` | 79 |
| `/datasets` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/developers` | Public | Server | ApplicationShell | — | `—` | 45 |
| `/developers/[...section]` | Public | Server | ApplicationShell | — | `—` | 34 |
| `/disciplines` | Public | Server | ApplicationShell | — | `—` | 30 |
| `/disciplines/[slug]` | Public | Server | ApplicationShell | — | `—` | 31 |
| `/discover` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/docs` | Public | Server | DocsShell | — | `—` | 119 |
| `/docs/account` | Public | Server | DocsShell | — | `—` | 155 |
| `/docs/getting-started` | Public | Server | DocsShell | — | `—` | 141 |
| `/docs/troubleshooting` | Public | Server | DocsShell | — | `—` | 104 |
| `/docs/tutorials` | Public | Server | DocsShell | — | `—` | 72 |
| `/docs/tutorials/publishing` | Public | Server | DocsShell | — | `—` | 208 |
| `/documentation` | Public | Client | ApplicationShell | — | `—` | 197 |
| `/documentation/[article]` | Public | Server | DocsShell | — | `—` | 61 |
| `/editorial` | Public | Server | ApplicationShell | — | `—` | 85 |
| `/editorial-desk` | Private | Client | WorkspaceSidebar | — | `/articles/${active, /editorial/submissions, /editorial/submissions/${active` | 334 |
| `/editorial-standards` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/editorial-studio` | Public | Server | ApplicationShell | — | `—` | 17 |
| `/editorial/members` | Private | Server | Redirect | /settings | `—` | 5 |
| `/editorial/reviews` | Private | Server | Redirect | /editorial-desk | `—` | 5 |
| `/editorial/submissions` | Private | Server | Redirect | /editorial-desk | `—` | 5 |
| `/engineering` | Public | Server | ApplicationShell | — | `—` | 19 |
| `/explore` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/features` | Public | Server | ApplicationShell | — | `—` | 108 |
| `/feed` | Private | Server | ApplicationShell | — | `—` | 11 |
| `/following` | Private | Server | ApplicationShell | — | `—` | 11 |
| `/forgot-password` | Public | Client | ApplicationShell | — | `/auth/request-password-reset, /auth/resend-password-reset` | 100 |
| `/guides` | Public | Server | ApplicationShell | — | `—` | 24 |
| `/help` | Public | Client | ApplicationShell | — | `—` | 205 |
| `/investigations` | Public | Server | ApplicationShell | — | `—` | 23 |
| `/legal` | Public | Server | ApplicationShell | — | `—` | 47 |
| `/legal/[document]` | Public | Server | LegalDocumentShell | — | `—` | 23 |
| `/library` | Private | Client | ApplicationShell | — | `—` | 7 |
| `/literature-reviews` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/messages` | Private | Client | ApplicationShell | — | `/conversations, /conversations/${activeId}/messages, /conversations/${id}/read` | 365 |
| `/messages/[conversationId]` | Private | Client | ApplicationShell | — | `—` | 11 |
| `/mission` | Public | Server | ApplicationShell | — | `—` | 22 |
| `/notifications` | Private | Client | ApplicationShell | — | `/notifications, /notifications/${id}/read, /notifications/read-all` | 121 |
| `/overview` | Public | Server | ApplicationShell | — | `—` | 92 |
| `/platform` | Public | Server | ApplicationShell | — | `—` | 18 |
| `/policy-briefs` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/privacy` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/profile` | Private | Client | ApplicationShell | — | `—` | 17 |
| `/profile/edit` | Private | Client | ApplicationShell | — | `—` | 7 |
| `/publications` | Public | Client | ApplicationShell | — | `/public/publications, /publications` | 228 |
| `/publications/[slug]` | Public | Server | ApplicationShell | — | `—` | 32 |
| `/publications/[slug]/[articleSlug]` | Public | Server | ApplicationShell | — | `—` | 10 |
| `/publishing` | Public | Server | ApplicationShell | — | `—` | 17 |
| `/reader/bookmarks` | Private | Client | WorkspaceSidebar | — | `/articles/${articleId}/bookmark, /reader/bookmarks` | 133 |
| `/reports` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/research` | Public | Client | ApplicationShell | — | `—` | 91 |
| `/research-integrity` | Public | Server | ApplicationShell | — | `—` | 15 |
| `/research-notes` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/research-papers` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/research-workspaces` | Public | Server | ApplicationShell | — | `—` | 17 |
| `/reset-password` | Public | Client | ApplicationShell | — | `/auth/reset-password` | 106 |
| `/retractions-policy` | Public | Server | ApplicationShell | — | `—` | 10 |
| `/review-articles` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/search` | Public | Client | ApplicationShell | — | `/public/search` | 243 |
| `/sections` | Public | Server | ApplicationShell | — | `—` | 31 |
| `/sections/[section]` | Public | Server | ApplicationShell | — | `—` | 29 |
| `/security` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/settings` | Private | Client | WorkspaceSidebar | — | `/auth/account/deletion-request, /auth/account/deletion-request/cancel, /auth/account/export` | 645 |
| `/settings/account` | Private | Client | ApplicationShell | — | `—` | 3 |
| `/settings/notifications` | Private | Client | ApplicationShell | — | `—` | 3 |
| `/settings/privacy` | Private | Client | ApplicationShell | — | `—` | 3 |
| `/settings/security` | Private | Client | ApplicationShell | — | `—` | 3 |
| `/signin` | Public | Client | ApplicationShell | — | `/auth/login, /auth/providers, /auth/register` | 258 |
| `/signup` | Public | Server | Redirect | /signin?create=1 | `—` | 5 |
| `/source-and-citation-guidelines` | Public | Server | ApplicationShell | — | `—` | 10 |
| `/standards/editorial` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/stories` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/stories/[slug]` | Public | Server | ApplicationShell | — | `—` | 7 |
| `/stories/[slug]/[storySlug]` | Public | Server | ApplicationShell | — | `—` | 19 |
| `/studio` | Private | Client | WorkspaceSidebar | — | `/articles, /articles/${id}, /articles/${id}/archive` | 415 |
| `/studio/[collection]` | Private | Server | ApplicationShell | — | `—` | 74 |
| `/studio/articles` | Private | Client | WorkspaceSidebar | — | `/articles` | 59 |
| `/studio/articles/[id]` | Private | Client | ApplicationShell | — | `/articles/${params, /media/articles/${params` | 596 |
| `/studio/articles/[id]/preview` | Private | Client | ApplicationShell | — | `/articles/${params` | 122 |
| `/studio/documents` | Private | Client | WorkspaceSidebar | — | `/files/${document, /files/${selectedSource}, /investigations/sources` | 155 |
| `/studio/investigations` | Private | Client | WorkspaceSidebar | — | `/investigations` | 37 |
| `/studio/investigations/[id]` | Private | Client | WorkspaceSidebar | — | `/files/${fileId}, /files/${sourceId}, /investigations/${params` | 295 |
| `/studio/notes` | Private | Client | WorkspaceSidebar | — | `/investigations/notes` | 50 |
| `/studio/projects` | Private | Client | WorkspaceSidebar | — | `/research/projects` | 55 |
| `/studio/projects/[id]` | Private | Client | WorkspaceSidebar | — | `/research/projects/${id}` | 33 |
| `/studio/references` | Private | Client | WorkspaceSidebar | — | `/references, /references${query, /references/import/bibtex` | 112 |
| `/studio/search` | Private | Client | WorkspaceSidebar | — | `/private/search` | 71 |
| `/studio/sources` | Private | Client | WorkspaceSidebar | — | `/investigations/sources` | 68 |
| `/studio/submissions` | Private | Client | WorkspaceSidebar | — | `/submissions` | 51 |
| `/studio/timeline` | Private | Client | WorkspaceSidebar | — | `/investigations/timeline` | 39 |
| `/submission-guidelines` | Public | Server | ApplicationShell | — | `—` | 11 |
| `/support` | Private | Client | ApplicationShell | — | `/support/tickets${query}` | 100 |
| `/support/new` | Private | Client | ApplicationShell | — | `/support/tickets` | 83 |
| `/support/tickets/[ticketId]` | Private | Client | ApplicationShell | — | `/support/tickets/${ticketId}, /support/tickets/${ticketId}/messages, /support/tickets/${ticketId}/status` | 167 |
| `/technical-reports` | Public | Server | ApplicationShell | — | `—` | 7 |
| `/terms` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/theory` | Public | Server | ApplicationShell | — | `—` | 63 |
| `/theory/[slug]` | Public | Server | DocsShell | — | `—` | 66 |
| `/topics` | Public | Server | ApplicationShell | — | `—` | 38 |
| `/topics/[topic]` | Public | Server | ApplicationShell | — | `—` | 42 |
| `/transparency` | Public | Server | ApplicationShell | — | `—` | 12 |
| `/trust` | Public | Server | ApplicationShell | — | `—` | 58 |
| `/verify-email` | Public | Client | ApplicationShell | — | `/auth/resend-verification, /auth/verify-email` | 103 |
| `/white-papers` | Public | Server | ApplicationShell | — | `—` | 5 |
| `/working-papers` | Public | Server | ApplicationShell | — | `—` | 4 |
| `/write` | Private | Client | ApplicationShell | — | `/articles` | 54 |
| `/write/[draftId]` | Private | Server | ApplicationShell | — | `—` | 6 |
