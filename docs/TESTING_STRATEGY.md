# Testing Strategy

## Unit and service tests

- Discovery and access query behavior
- OAuth and identity behavior
- Storage and file-signature validation
- Signup policy
- Authentication token behavior

## Integration tests

- Authentication lifecycle
- Public/private article visibility
- Investigation and publication authorization
- Conversation and message participant access
- Comments, follows, likes and bookmarks

## Browser tests

Registration, login, dashboard, editor saving, preview, publication, public rendering, profiles, following, messaging, notifications and settings.

The test suite must not mark browser flows passed unless they run in a real browser against the implemented route and persistence path.
