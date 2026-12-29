# Security

THANATOS applies:

- HttpOnly, SameSite session cookies.
- bcrypt password hashing.
- hashed, single-use verification/reset tokens.
- database-backed session revocation.
- API authorization checks independent of UI controls.
- Redis-backed rate limiting.
- server-side input validation.
- private storage access through application routes.
- configured malware scanning.
- security headers and CORS allowlisting.

Security-sensitive failures must not include stack traces or credentials. Request IDs are attached to responses for operational correlation.

This repository does not claim SOC 2, ISO 27001 or a completed third-party penetration test.
