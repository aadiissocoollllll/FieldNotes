# API Reference

The application API is mounted at `/api/v1`.

## Public route groups

- Articles and article details
- Publications
- Authors
- Topics
- Sections
- Public search
- Sitemap

## Authenticated route groups

- Authentication and account lifecycle
- Investigations and private sources
- Articles, submissions and publication review
- Public references and bibliography
- Follows, likes, bookmarks and comments
- Notifications
- Direct conversations and messages
- Dashboard and private search
- Support tickets, conversations and email outbox

## Support tickets

The support API is mounted at `/api/v1/support`. All ticket routes require an authenticated account; ticket creation additionally requires a verified email address. Requesters are scoped to their own records, while normalized addresses in the `SUPPORT_STAFF_EMAILS` allowlist receive support-agent access.

- `GET /tickets?status=OPEN&page=1&pageSize=20` lists a requester's tickets or the agent queue. Page size is capped at 50.
- `POST /tickets` accepts `{ "category": "OTHER", "subject": "...", "message": "..." }`; maximum lengths are 160 and 5,000 characters. Limit: 5 attempts per hour per client IP.
- `GET /tickets/:ticketId` retrieves a ticket and ordered messages, subject to requester/agent authorization.
- `POST /tickets/:ticketId/messages` accepts `{ "message": "..." }`. Closed tickets return conflict; limit: 20 attempts per hour per client IP.
- `PATCH /tickets/:ticketId/status` is agent-only and accepts a `SupportTicketStatus`.
- `POST /internal/email-outbox/process` is for the persistent worker only and requires the `x-thanatos-job-secret` header.

Ticket subjects and message bodies are encrypted at rest with the application encryption key. The API decrypts content for authorized views and email delivery; this is not end-to-end encryption. Notification delivery state is returned with a ticket and is not a guarantee of inbox delivery. See [support system operations](./SUPPORT_SYSTEM.md).

## Error behavior

Errors use JSON response bodies and HTTP status codes. Protected resources return 401 for a missing session and 403 or 404 for authorization boundaries. A `x-request-id` response header may be used for operator support correlation.
