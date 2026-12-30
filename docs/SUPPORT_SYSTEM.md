# Support system

This describes the repository implementation. It does not certify a live support operation, staffed mailbox, or email delivery.

## User workflow

1. A signed-in, email-verified user opens `/support/new`, selects a category, and submits a subject and message.
2. The API stores a ticket and its first message in PostgreSQL, encrypting the subject and message body with the application's field-encryption key.
3. The requester can list and read only their own tickets, add replies, and see whether related email notifications are pending, sent, blocked, or failed.
4. An allowlisted support agent can list all tickets, read and reply to them, and update ticket status. Agent access is based on normalized email addresses in `SUPPORT_STAFF_EMAILS`; it is not a separate role-management system.
5. Replies are persisted before notification delivery. A closed ticket cannot receive a reply; the requester is directed to open a new ticket.

The Help Centre and Contact page link to the ticket workflow. Email notifications are supplemental: users can continue to use the ticket conversation when email delivery is unavailable.

## API contract

All routes are mounted under `/api/v1/support`.

| Method and path | Access | Behavior |
|---|---|---|
| `GET /tickets` | Authenticated | Requesters see their own tickets; support agents see all. Supports status and bounded pagination filters. |
| `POST /tickets` | Authenticated, verified email | Creates a ticket and its first message. Limited to 5 attempts per hour per client IP. |
| `GET /tickets/:ticketId` | Authenticated | Returns the ticket only to its requester or an allowlisted support agent. |
| `POST /tickets/:ticketId/messages` | Authenticated | Adds a reply and updates ticket status. Limited to 20 attempts per hour per client IP. |
| `PATCH /tickets/:ticketId/status` | Support agent | Changes status. Requesters receive a persisted status-change notification event. |
| `POST /internal/email-outbox/process` | Internal job secret | Claims and delivers due email events. Must never be exposed to browsers or called without `x-thanatos-job-secret`. |

Unauthorized requesters receive a not-found response for tickets they do not own, avoiding ticket-existence disclosure. Inputs are validated by Zod and ticket identifiers must be UUIDs.

The IP rate-limit key depends on Express's request-IP and trusted-proxy configuration. Review proxy trust settings for the deployed API so limits use the actual client address rather than a shared proxy address.

## Email delivery

Notification events are stored in `SupportTicketEmail` as part of the same database transaction as the ticket, message, or status change that caused them. The worker polls the internal processor every 15 seconds. The processor claims an event atomically, sends using the existing Resend-or-SMTP mail service, and records `SENT`, `BLOCKED`, or a retry/failure state.

| Event | Recipient |
|---|---|
| Ticket opened | Requester and `SUPPORT_EMAIL` |
| Requester reply | `SUPPORT_EMAIL` |
| Support reply | Requester |
| Support status change | Requester |

Retries are bounded at five attempts with exponential delays. A process that crashes while handling an event leaves it recoverable after ten minutes. Because a process can stop after the provider accepts a message but before the database records `SENT`, delivery is at-least-once and a duplicate notification is possible. Notification status and the ticket status at event creation are persisted; `SENT` means the provider accepted the send request, not that a recipient's inbox received it. Provider delivery, bounces, spam filtering, and complaint handling are not verified by this application.

If delivery or the support mailbox is unconfigured, the ticket is still saved and the affected notification is marked `BLOCKED` with a visible reason. When delivery configuration becomes available, eligible blocked events are returned to the pending queue. A missing support mailbox continues to block events addressed to support.

## Required configuration and deployment

- `SUPPORT_EMAIL`: monitored address receiving new-ticket and requester-reply notifications.
- `SUPPORT_STAFF_EMAILS`: comma-separated, tightly controlled staff accounts. These accounts can read every ticket.
- A working transactional provider: either Resend (`RESEND_API_KEY` and `SMTP_FROM`) or SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`).
- `WEB_ORIGIN`: public web origin used to construct ticket links.
- API and worker access to the same production PostgreSQL database, encryption key, and internal API endpoint.
- A persistent worker process with its existing Redis and Kafka configuration. The support poller is part of that worker; an API-only deployment does not deliver queued notifications.
- Apply the support Prisma migration through the reviewed release process before deploying code that queries the new tables.

Do not place provider secrets in browser-visible variables, print their values, or use a production database for integration tests.

## Privacy and operations

Ticket subjects and message bodies use application-level encryption at rest. This is not end-to-end encryption: the API decrypts content to display it and to construct notification emails. Email therefore transmits ticket content to the configured provider and recipient. Avoid including passwords, authentication codes, private-source identities, or other secrets in tickets.

Restrict `SUPPORT_STAFF_EMAILS` and mailbox access, rotate secrets through the hosting provider, and review support access when staff change. Ticket records, messages, and outbox events follow the database's account-deletion cascade; this is not a configurable retention or legal-hold system. The processor logs notification identifiers and error names, not message bodies.

Operational checks:

1. Verify the migration is applied and API `/ready` reports healthy database and Redis dependencies.
2. Confirm the persistent worker is running and can reach the API; inspect its logs without exposing message content.
3. Inspect notification states through the authenticated ticket UI and confirm that a test message is accepted by the configured provider.
4. Verify delivery at the recipient mailbox separately; provider acceptance alone is not proof of inbox delivery.
5. Exercise requester isolation and support-agent access with separate test accounts against an isolated database.

## Current verification and deployment caveats

- The support schema migration is applied in Production and the API/web support surfaces are deployed. The unauthenticated ticket endpoint returns `401`; this confirms the route's authentication gate, not authenticated database workflow correctness.
- Unit and route integration tests are present. Database-backed tests require isolated `AUTH_TEST_DATABASE_URL` and `AUTH_TEST_REDIS_URL`; a skipped integration test is not verification.
- Production email delivery, authenticated staff/requester workflows, and the persistent worker are not verified.
- The current Vercel environment inventory did not contain `SUPPORT_EMAIL` or `SUPPORT_STAFF_EMAILS`. Secret values were not inspected. No worker project was present in the linked Vercel project inventory.
- The production migration and API/web deployment were performed with explicit authorization. No production environment-variable changes were made.
