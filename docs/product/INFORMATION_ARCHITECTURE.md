# FIELDNOTES Information Architecture

## Public environment

Primary navigation:

- Home
- Discover
- Investigations
- Publications
- Topics
- Engineering
- About

Utility navigation:

- Search
- Sign in or account
- Theme

Public routes currently implemented or represented:

- `/`
- `/discover`
- `/search`
- `/disciplines`
- `/investigations`
- `/publications`
- `/publications/:slug`
- `/article/:publicationSlug/:articleSlug`
- `/authors/:username`
- `/topics`
- `/topics/:topic`
- `/sections`
- `/sections/:section`
- `/engineering`
- `/about`

Routes not backed by a public implementation remain marked draft or unavailable and must not appear as working product features.

## Private environment

Primary workspace navigation:

### Workspace

- Overview
- Investigations
- Articles
- Editorial desk

### Account

- Profile and account settings

Existing private routes:

- `/studio`
- `/studio/investigations/:id`
- `/studio/articles/:id`
- `/editorial`
- `/settings`

Standalone routes for sources, notes, timeline, submissions, review, publication members, and publication settings are not introduced until backed by usable functionality.

## Route separation

Public header and footer are excluded from `/studio/*`, `/editorial/*`, and private account operations. Private pages use a consistent workspace sidebar and private environment identification.
