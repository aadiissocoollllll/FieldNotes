# DESIGN SYSTEM RECONSTRUCTION

## Single Source of Truth
`apps/web/src/styles/tokens.css` is the **only** CSS file in `apps/web/src/` declaring `:root` (118 tokens total across light and dark themes).

## Import Order (`apps/web/src/app/layout.tsx`)
1. `./styles.css` (consolidated workspace-only legacy rules, 0 hex, 0 font leaks)
2. `@/styles/tokens.css` (sole `:root`, global reset, containment, autofill override, buttons, eyebrows, empty states)
3. `@/styles/shell.css` (header, mutually exclusive desktop/mobile actions, drawer, footer, auth split shell)
4. `@/styles/editorial.css` (hero, plates, 4/2/1 domain strip, public sections, cards, developer reference grid)
5. `@/styles/docs-legal.css` (docs shell, TOC, callouts, tables, single-numbering legal layout)
6. `@/styles/workspace.css` (sidebar, studio templates, editor toolbar, forms, modals, metrics, draft/library rows)
7. `@/styles/product.css` (feed, two-pane messages, notifications, Linear-standard command palette, mastheads)

## Typography (`next/font/google`)
- `--font-display`: `Source Serif 4` (display H1–H4, editorial reading body)
- `--font-sans`: `Inter` (UI, navigation, forms, tables)
- `--font-mono`: `IBM Plex Mono` (eyebrows, metadata, buttons, identifiers, code)

## Core Geometry & Contrast
- Max container width: `1240px`; reading measure: `68ch`; gutter: `clamp(20px, 4vw, 48px)`; section-y: `clamp(56px, 8vw, 112px)`
- Card padding: `clamp(24px, 2.2vw, 28px)`; grid gap: `clamp(16px, 2vw, 28px)`; border radius: `2px` architectural max
- Buttons: `44px` standard / `36px` small, `IBM Plex Mono` `11px` uppercase `0.1em` tracking
- Inputs: `48px` height, hairline `--rule`, `--paper` fill, `15px` Inter, mono `11px` uppercase label above, `-webkit-autofill` neutralized
- Empty states: dashed `--rule-strong`, `--paper-2`, serif title, sans description, single CTA
- Dark mode contrast fix: `--on-signal` switches from `#ffffff` (light, on `#a54e38`) to `#101915` (dark, on `#df8e75`) so unread pills maintain WCAG AA contrast in both themes.
