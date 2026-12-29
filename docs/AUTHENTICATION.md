# Authentication

THANATOS uses HttpOnly, SameSite session cookies and database-backed session records. Passwords are bcrypt-hashed. Verification and reset tokens are single-use and hashed at rest.

## Email/password

- Registration is email-verified.
- Password reset requests return a generic response.
- Reset and password changes revoke prior sessions.
- Login and sensitive account actions use Redis-backed rate limits.

## OAuth

Google, GitHub and IEEE providers are supported only when their server-side credentials and callback URLs are configured. Linking requires an authenticated session and rejects provider identities already linked to another account.

OAuth providers must use HTTPS callback URLs in production and exact `WEB_ORIGIN`/redirect configuration.
