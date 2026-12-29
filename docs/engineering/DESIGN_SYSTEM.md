# FIELDNOTES Design System

## Foundation

The implementation uses centralized CSS tokens for:

- Primary and secondary surfaces
- Ink and muted text
- Deep ink-blue accent
- Editorial red accent
- Borders
- Spacing
- Radii
- Dialog shadows
- Public and editorial layout widths
- Sticky and dialog z-index layers

Light mode is the default. Dark mode is persisted in `localStorage` and applied before hydration to reduce theme flashing.

## Typography

- Serif: editorial headlines and reading experiences
- Sans-serif: navigation, controls, metadata, and workspace UI
- Monospace: labels and technical identifiers

## Components

Reusable shell components now include:

- `ApplicationShell`
- `Header`
- `WorkspaceSidebar`
- `ThemeToggle`
- `Footer`
- `ArticleList`
- `PublicationList`
- `TopicsDirectory`

Existing route-level components also provide:

- Buttons
- Form fields
- Notices
- Status pills
- Tables/lists
- Search/filter controls
- Modals
- Empty and loading states
- Pagination

## Known inventory debt

The shared CSS still contains route-specific overrides. The next design-system work should extract primitives and migrate route CSS out of the monolithic stylesheet.
