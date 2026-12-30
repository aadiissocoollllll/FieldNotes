# Changelog

This file records repository changes and does not imply that they have been deployed.

## Unreleased

- Added authenticated, content-type-specific Studio collections for research document categories and typed create actions.
- Filtered the Studio Articles collection to editorial content types and added sorting; research collections support status filtering including archived work.
- Added a focused browser test for the white-paper collection and draft creation flow.
- Rebuilt footer groups around Explore, Platform, Resources, About and Trust & Legal, and corrected the accessibility destination.
- Fixed TypeScript inference in the article edit-status check that blocked the latest Vercel API build.
- Added documentation standards, a legal review register, and an operations guide.
- Added database-backed authenticated support tickets, conversations, staff-only status controls, encrypted message/subject fields, and a retryable email outbox polled by the persistent worker.
- Added requester-scoped support pages, ticket email-state visibility, Help Centre guidance, and links from Contact.
- Added support API, schema, migration, environment, privacy, worker, and test documentation; corrected messaging guidance to match its implemented conversation routes.
- Expanded the documentation centre with research-collection, white-paper, direct-messaging, and support guides plus article navigation.
- Expanded mission and approach content with evidence, privacy-boundary, editorial-accountability, and accessibility principles without claiming unverified certification or peer review.
- Improved outbox crash recovery and recorded ticket status at notification-event creation so delayed email does not misstate a later ticket state.
- Expanded the database integration workflow to exercise bookmarks, threaded comments and moderation, encrypted direct messages, participant isolation, read/unread state, and conversation hiding; the workflow still requires isolated PostgreSQL and Redis services to run.
