# PUBLISHING AND TEMPLATE AUDIT

## Canonical Template Catalog (`apps/web/src/config/document-templates.ts`)
- **Editorial group (8 formats)**: Article, Investigation, Essay, Analysis, Interview, Explainer, Opinion, Review.
- **Research group (11 formats)**: Research paper, Research note, Working paper, White paper, Technical report, Research brief, Policy brief, Case study, Dataset, Literature review, Review article.
- Each template defines: `id`, `contentType`, `defaultSection`, `defaultFormat`, `starterBody`, `metadata`, `fields`, `directoryHref`, `helpAnchor`.

## Creation & Editing Flow
1. Selecting any card in `TemplatesMenu` dispatches `POST /articles` with structured `starterBody` and `typeMetadata` and routes straight to `/studio/articles/[id]`.
2. Unauthenticated template clicks preserve `/signin?next=/studio?createTemplate=<id>`.
3. Editor (`apps/web/src/app/studio/articles/[id]/page.tsx`) provides debounced autosave, explicit save, optimistic-concurrency `updatedAt`, localStorage recovery backup on save failure, live preview toggle, and dedicated `/studio/articles/[id]/preview` route.
4. `RichTextEditor` groups controls cleanly with `.toolbar-sep` dividers: headings (`P`, `H1–H4`), typography, emphasis, color/highlight/inline code, lists/quote/code block/divider, alignment, link/image/table, undo/redo.
5. **Known limitation**: Publication-independent drafts vs publication-backed editorial desk routing and slug-collision handling are implemented in `apps/api/src/routes/platform.routes.ts`, but live DB mutation testing is BLOCKED without a provisioned PostgreSQL instance.
