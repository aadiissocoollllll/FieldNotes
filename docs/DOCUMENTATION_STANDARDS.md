# Documentation standards

Documentation must describe behavior present in the repository and distinguish local implementation from production/provider verification.

For each new or materially changed user-facing feature, update all applicable items in the same change:

1. User-facing implementation and navigation.
2. Technical documentation, including API and data model changes.
3. User guide instructions based on the actual workflow.
4. Focused tests for new or corrected behavior.
5. Route inventory and access level.
6. Feature status with the exact verification evidence and remaining blockers.

## Accuracy rules

- Do not call a page or control complete solely because it renders.
- State when a workflow depends on external credentials, infrastructure, operator input, or a live database.
- Do not claim email delivery, production deployment, legal approval, accessibility conformance, or security certification without evidence.
- Mark policies as drafts until operator and qualified legal review is complete.
- Prefer instructions that name the current route, action, and expected result.
- Render API paths, parameters, commands, and configuration names as code; include runnable examples only when the route and options are verified against the current implementation.
- Show version numbers, review dates, and status labels only when backed by maintained release or review data.
- Remove or update navigation when a route is unavailable; do not use placeholder destinations.
