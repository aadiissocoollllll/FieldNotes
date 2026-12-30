# Route Inventory

Status: Repository route inventory. Runtime behavior is only marked verified where a test covers it.

| Area | Routes | Status |
|---|---|---|
| Public discovery | `/`, `/discover`, `/editorial`, `/research`, `/publications`, `/topics`, `/authors`, `/search` | Mixed; verify live data |
| Platform | `/platform`, `/features`, `/investigations`, `/research-workspaces`, `/source-library`, `/editorial-workflow` | Route content implemented; feature availability must be checked against API |
| Documentation | `/documentation` and `/documentation/*` | Documentation centre, guide pages, search, table of contents, and previous/next navigation are implemented; verify article accuracy and assistive-technology behavior |
| Developer | `/developers`, `/developers/api`, `/developers/authentication`, `/developers/changelog` | Partially implemented; no public SDK or webhook |
| Governance | `/editorial-standards`, `/research-integrity`, `/author-guidelines`, `/submission-guidelines`, `/corrections-policy`, `/retractions-policy`, `/conflicts-of-interest`, `/source-and-citation-guidelines`, `/ai-editorial-policy` | To be implemented and clearly marked until adopted |
| Legal | `/legal` and `/legal/*` | Draft routes; not effective policies |
| Account | `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/settings` | Implemented surface; provider behavior requires verification |
| Studio | `/studio` and `/studio/*` | Implemented surface; backend authorization varies by workflow |
| Studio article collection and editor | `/studio/articles`, `/studio/articles/[id]`, `/studio/articles/[id]/preview` | Article collection filters editorial document types; editor is article-ID based |
| Studio research collections | `/studio/white-papers`, `/studio/research-papers`, `/studio/research-notes`, `/studio/working-papers`, `/studio/technical-reports`, `/studio/research-briefs`, `/studio/policy-briefs`, `/studio/case-studies`, `/studio/datasets`, `/studio/literature-reviews`, `/studio/review-articles` | Authenticated collection routes filter the caller's own documents by content type; create actions open the shared typed editor flow |
| Support | `/support`, `/support/new`, `/support/tickets/[ticketId]` | Ticket list, creation, and conversation UI are connected to authenticated API routes; production database, staff configuration, worker, and email delivery remain unverified |
| Contact | `/contact` | Contact guidance links users to the support ticket workflow |

The catch-all route resolves configured information pages. Any route not present in the route inventory or information-page configuration should return 404.
