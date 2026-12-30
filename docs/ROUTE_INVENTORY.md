# Route Inventory

Status: Current implementation inventory. Verify against the web application before publication.

| Area | Routes | Status |
|---|---|---|
| Public discovery | `/`, `/discover`, `/editorial`, `/research`, `/publications`, `/topics`, `/authors`, `/search` | Mixed; verify live data |
| Platform | `/platform`, `/features`, `/investigations`, `/research-workspaces`, `/source-library`, `/editorial-workflow` | Route content implemented; feature availability must be checked against API |
| Documentation | `/documentation` and `/documentation/*` | Partially implemented; routes require content |
| Developer | `/developers`, `/developers/api`, `/developers/authentication`, `/developers/changelog` | Partially implemented; no public SDK or webhook |
| Governance | `/editorial-standards`, `/research-integrity`, `/author-guidelines`, `/submission-guidelines`, `/corrections-policy`, `/retractions-policy`, `/conflicts-of-interest`, `/source-and-citation-guidelines`, `/ai-editorial-policy` | To be implemented and clearly marked until adopted |
| Legal | `/legal` and `/legal/*` | Draft routes; not effective policies |
| Account | `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/settings` | Implemented surface; provider behavior requires verification |
| Studio | `/studio` and `/studio/*` | Implemented surface; backend authorization varies by workflow |

The catch-all route resolves configured information pages. Any route not present in the route inventory or information-page configuration should return 404.
