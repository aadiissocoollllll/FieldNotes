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

## Error behavior

Errors use JSON response bodies and HTTP status codes. Protected resources return 401 for a missing session and 403 or 404 for authorization boundaries. A `x-request-id` response header may be used for operator support correlation.
