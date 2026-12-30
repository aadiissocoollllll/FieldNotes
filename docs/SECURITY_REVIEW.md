# Security Review

## Implemented controls

- Server-side authentication and role checks
- HttpOnly session cookies
- Password hashing
- Hash-stored verification and reset tokens
- OAuth state-bound callback flow
- Input and file-signature validation
- Selected field and file encryption at rest
- Redis-backed sensitive-operation rate limits
- Conversation participant authorization

## Remaining verification

- Live OAuth issuer, audience and callback behavior
- Production cookie Secure, Domain and SameSite behavior
- Database migration and backup behavior
- Redis availability and worker delivery
- Direct-message abuse controls and attachment handling
- Independent security review

No SOC 2, ISO 27001, end-to-end encryption or anonymity claims are made.
