# Environment variables

## Authoritative local contract

Run `npm run setup` to create:

- root `.env` for the API and worker
- `apps/web/.env.local` for browser and server-side Next.js configuration

The root template uses the Compose PostgreSQL database (`thanatos`) and Redis. It contains placeholders only; `npm run setup` replaces signing and encryption placeholders with local random values.

## Required names

| Variable | Consumer | Public or secret | Required environment |
|---|---|---|---|
| `NODE_ENV` | API, worker | Public | All |
| `API_PORT` / `PORT` | API | Public | API |
| `APP_URL` | API | Public | Production |
| `WEB_ORIGIN` | API CORS/cookies | Public | All, exact frontend origin |
| `NEXT_PUBLIC_API_URL` | Browser | Public | Web build; API `/api/v1` origin |
| `THANATOS_API_INTERNAL_URL` | Next.js server, worker | Public/server-only | Web server and worker |
| `SITE_URL` / `NEXT_PUBLIC_SITE_URL` | Next.js | Public | Web |
| `DATABASE_URL` | API | Secret | API |
| `MIGRATION_DATABASE_URL` | Prisma migration CLI | Secret | Migration process |
| `REDIS_URL` | API, worker | Secret | API and worker |
| `JWT_SECRET` | API sessions, OAuth state, worker | Secret | API and worker |
| `SESSION_SECRET` | API sessions | Secret | API |
| `ENCRYPTION_KEY` | API | Secret | API |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` | API | Secret credentials, public URI | API only when Google is enabled |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` / `GITHUB_REDIRECT_URI` | API | Secret credentials, public URI | API only when GitHub is enabled |
| `IEEE_*` | API | Secret credentials, public endpoints/URI | API only when an OIDC provider is registered |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | API | Secret except port/from | API only for SMTP email |
| `RESEND_API_KEY` | API | Secret | API only when Resend is used |
| `SMTP_FROM` | API | Public sender address | Required by the configured Resend or SMTP mail path |
| `SUPPORT_EMAIL` | API | Public mailbox address | Required for support-team notifications |
| `SUPPORT_STAFF_EMAILS` | API | Sensitive access-control list | Comma-separated support-agent email addresses |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` | API | Secret except endpoint/region/bucket | API storage |
| `UPLOAD_DIR` | API | Public | Local/self-hosted API |

`FIELDNOTES_API_INTERNAL_URL` is retained only as a worker compatibility alias. `THANATOS_API_INTERNAL_URL` is the authoritative name.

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
| `SMTP_FROM` | No | Email | Sender address used by the transactional email service. |
| `SUPPORT_EMAIL` | No | Support | Mailbox receiving new-ticket and requester-reply notifications. |
| `SUPPORT_STAFF_EMAILS` | Treat as sensitive | Support | Comma-separated account emails with access to every support ticket. Keep this allowlist minimal. |
| `S3_*` or `STORAGE_CONNECTION_STRING` | Yes | Storage | S3-compatible or Azure Blob storage. |
| `MALWARE_SCAN_URL/TOKEN` | Yes | Optional | Malware scan service. |

## Worker

The worker requires `REDIS_URL`, `JWT_SECRET`, `THANATOS_API_INTERNAL_URL` (or the compatibility alias `FIELDNOTES_API_INTERNAL_URL`), and `NODE_ENV=production`. The support email processor is polled by this persistent worker. The API must have `SUPPORT_EMAIL`, `SUPPORT_STAFF_EMAILS`, `WEB_ORIGIN`, and a working transactional email provider configured for the corresponding support workflows. See [the support system runbook](./SUPPORT_SYSTEM.md).
