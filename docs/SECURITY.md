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

## Support records

Support tickets and replies are restricted server-side to the requester or accounts whose normalized email appears in `SUPPORT_STAFF_EMAILS`. Keep this allowlist minimal: every listed account can access all tickets. The internal outbox processor requires the job-secret header and must only be called by the trusted worker.

Ticket subjects and messages use the application's field-encryption key at rest. This is not end-to-end encryption: authorized API code decrypts content, and email notifications transmit relevant ticket content through the configured provider. Users should not submit credentials, authentication codes, or confidential source identities in tickets. Support access, mail-provider handling, and retention require operational review; the repository does not supply a configurable retention or legal-hold system.
