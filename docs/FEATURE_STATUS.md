# Feature status

Implemented and integration-tested in this repository:

- Public and private content taxonomy.
- Editorial/research/workspace routes.
- Account settings, sessions, privacy preferences and export generation.
- Reference library and BibTeX/RIS/CSL-oriented APIs.
- GitHub and configurable IEEE OAuth routes.
- Redis-backed worker and scheduled publication job.

External-provider verified:

- No real Google, GitHub, IEEE, SMTP/Resend, S3/Azure or production hosting credentials are asserted as verified.

Incomplete:

- Durable asynchronous export artifact lifecycle.
- Automatic deletion worker processing.
- Complete dataset/attachment lifecycle.
- Production deployment and provider-level monitoring.
