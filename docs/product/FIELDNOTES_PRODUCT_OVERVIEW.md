# FIELDNOTES Product Overview

## Source

The primary specification is `FIELDNOTES.pdf` (45 pages). It defines a pre-development product and initial public beta target.

## Product vision

FIELDNOTES is an editorial publishing and investigative research platform for independent journalists, writers, editors, and small editorial organizations.

Its central proposition is:

**Research privately. Investigate thoroughly. Publish transparently.**

The platform connects a private investigation workspace with a public publication network while keeping those environments structurally and legally separate.

## Users

- Independent investigative journalist
- Publication editor
- Contributing writer
- Public reader
- Publication administrator

## Core environments

### Public publication environment

- Homepage and editorial discovery
- Discover/search experience
- Publications and author profiles
- Topics and investigations/series
- Long-form articles
- Public references and correction history

### Private research studio

- Workspace overview
- Investigations
- Sources and private uploads
- Research notes
- Timelines
- Draft articles
- Submissions
- Publication and account settings

## Product modules

1. Authentication and identity
2. Investigations
3. Source library
4. Research notes
5. Investigation timeline
6. Article editor
7. Claim and public reference management
8. Editorial workflow
9. Publications and membership
10. Corrections and version history
11. Discovery and reader experience

## Supported editorial states

Draft, submitted, in review, revision requested, approved, scheduled, published, and archived.

## Publication roles

Owner, administrator, editor, reviewer, author, and contributor. Server-side authorization is required; frontend hiding is not sufficient.

## Security requirements

- Investigation data is private by default.
- Publication membership does not imply investigation access.
- Submitted articles expose only the submitted article.
- Public endpoints must not expose drafts, private sources, private notes, investigations, or editorial comments.
- Private files require authorized access.
- Uploads require strict validation and controlled storage.
- Passwords, cookies, rate limits, backups, audit logging, and secure session handling are required.
- Malware scanning is required in the product specification but is not claimed here unless implemented and verified.
 - Optional research-note end-to-end encryption uses browser-held AES-GCM keys. The server stores ciphertext, nonce, and algorithm metadata; note titles remain normal encrypted server fields. A browser key is not a recovery guarantee.

## MVP boundaries

The MVP requires end-to-end publishing and research workflows: registration, profile, publications, article drafts/autosave, public article rendering, investigation and source management, private notes, timeline, editorial submissions/review, versions, corrections, search, author/publication discovery, RSS, and responsive UI.

Explicitly deferred areas include AI conclusions, automated fact verification, facial recognition, real-time collaborative editing, end-to-end encrypted newsroom collaboration, native apps, complex data visualization, and Kafka-based analytics.

## Unresolved product decisions

- Real rich-text structured-document editor must replace or extend the current plain textarea when feasible.
- Malware scanning policy and implementation require an explicit provider and test strategy.
- Missing public bookmark/follow/notification models require product decisions before implementation.
- Publication logo and cover-image fields are not modeled in the current schema.
- Advanced investigation roles and note visibility beyond private ownership are not fully modeled.