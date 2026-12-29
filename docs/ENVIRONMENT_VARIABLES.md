# Environment variables

Create secrets outside source control. `.env.example` documents local development defaults.

## Frontend

| Variable | Secret | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | No | Yes | Browser-visible API base URL, for example `https://api.example.com/api/v1`. |
| `NEXT_PUBLIC_SITE_URL` | No | Yes | Public canonical site origin. |
| `THANATOS_API_INTERNAL_URL` | No | Server rendering | API URL reachable from the web server. `FIELDNOTES_API_INTERNAL_URL` remains accepted for migration compatibility. |
| `SITE_URL` | No | Yes | Canonical public origin. |

Never place database passwords, signing keys or provider secrets in `NEXT_PUBLIC_*`.

## API

| Variable | Secret | Required | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Yes | Yes | PostgreSQL connection string. |
| `MIGRATION_DATABASE_URL` | Yes | Recommended | Direct migration connection. |
| `REDIS_URL` | Yes | Yes | BullMQ and rate-limit Redis. |
| `SESSION_SECRET` | Yes | Yes | Session JWT signing. Use at least 32 random bytes. |
| `JWT_SECRET` | Yes | Compatibility | Existing internal job/signing secret. |
| `ENCRYPTION_KEY` | Yes | Yes | 32-byte base64 application field encryption key. |
| `WEB_ORIGIN` | No | Yes | Exact deployed frontend origin. |
| `GOOGLE_*` | Yes for OAuth | Optional | Google OAuth credentials and callback. |
| `GITHUB_*` | Yes for OAuth | Optional | GitHub OAuth credentials and callback. |
| `IEEE_*` | Yes for OIDC | Optional | IEEE OIDC endpoints and credentials. |
| `SMTP_*` / `RESEND_API_KEY` | Yes | Email | Transactional email delivery. |
| `S3_*` or `STORAGE_CONNECTION_STRING` | Yes | Storage | S3-compatible or Azure Blob storage. |
| `MALWARE_SCAN_URL/TOKEN` | Yes | Optional | Malware scan service. |

## Worker

The worker requires `REDIS_URL`, `JWT_SECRET`, `THANATOS_API_INTERNAL_URL` (or the compatibility alias `FIELDNOTES_API_INTERNAL_URL`), and `NODE_ENV=production`. Add database variables when database-backed jobs are added.
