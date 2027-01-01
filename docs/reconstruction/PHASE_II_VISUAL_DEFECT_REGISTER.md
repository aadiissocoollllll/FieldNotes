# PHASE II — VISUAL DEFECT REGISTER & PIXEL-LEVEL AUDIT

Date: 2027-01-01 · Scope: 95 rendered routes across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, `375×812`.

## Resolved Defects (Verified in After-Fix Screenshots & Automated Re-Audit)

| ID | Severity | Route(s) | Component | Defect | Root Cause | Fix | Verification | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P2-01 | Critical | `/publications` | `.publications-hero` | Light paper background made eyebrow, lime H1, and ghost button nearly invisible | Legacy `.public-page-hero` light surface overrode `.publications-hero` inverse styling | Restored full inverse surface, eyebrow, H1 italic, lead, ghost button, and `TH/TS` mark in `styles/editorial.css` + `eyebrow-light` in `publications/page.tsx` | `after-publications-1440.png` inspected | FIXED |
| P2-02 | Critical | All footer pages | `.footer-link-status` | `DRAFT` pill wrapped vertically (`DRA/FT`, `DRAF/T`) in 5-col footer | Missing `white-space: nowrap; flex: 0 0 auto;` and narrow column ratio | Updated `.footer-link-status` and `.footer-main` ratio (`0.9fr / 2.3fr`) in `styles/shell.css` | `after-developers-1440.png`, `after-disciplines-1440.png`, `after-discover-1440.png` | FIXED |
| P2-03 | High | `/signin` | `.auth-aside-copy h1` | Left-panel serif H1 wrapped to 4 lines | `max-width: 14ch` too narrow at `48px` | Adjusted to `max-width: 18ch; font-size: clamp(32px, 3.2vw, 44px)` in `styles/shell.css` | `after-signin-1440.png` (3 lines) + Playwright `0` defects | FIXED |
| P2-04 | High | `/editorial-studio`, `/research-workspaces`, `/publishing`, `/engineering`, `/platform`, `/discover`, `/explore`, `/trust`, `/legal` | Headings | Heading hierarchy skipped `h1 → h3` | Card/empty-state headings rendered `<h3>` without intervening `<h2>` | Added `<h2>` section headings (and changed `FeedList` empty state to `<h2>`) | Re-audit: `0` `HEADING_SKIP` across 95 routes | FIXED |
| P2-05 | High | `/docs` | `.t-doc-card-grid` | 3-column grid cramped inside middle docs column (~190px cards, awkward title wraps) | 3 columns unsuitable between `248px` sidebar and `210px` TOC | Changed to `repeat(2, minmax(0, 1fr))` (`1fr` `<720px`) in `styles/docs-legal.css` | `after-docs-1440.png` inspected | FIXED |
| P2-06 | High | `/developers` | `.developer-surface-summary` | Button in right column misaligned vertically with heading | Missing `align-items: center` and tighter spacing | Aligned grid row in `styles/editorial.css` | `after-developers-1440.png` inspected | FIXED |
| P2-07 | High | `/research` | `.research-discovery-art` | Concentric ring monogram and `OPEN KNOWLEDGE` chip looked sparse/offset | Unconstrained width and absolute offsets | Centered `280×280` frame with bordered chip in `styles/editorial.css` | `after-research-1440.png` inspected | FIXED |
| P2-08 | High | `/disciplines` | `.discipline-row` | `Environment & Society` and `Opinion & Commentary` wrapped awkwardly to 2 lines | Narrow `.55fr` title column | Rebalanced to `48px minmax(0, 0.85fr) minmax(0, 1.15fr) 24px` | `after-disciplines-1440.png` (all 7 rows 1 line) | FIXED |
| P2-09 | Medium | `/legal/*` | `.legal-meta-grid` | `STATUS` cell wrapped tightly compared to short `VERSION`/`UPDATED` cells | Equal 4-col grid | Changed to `1.6fr / 0.7fr / 0.85fr / 1fr` in `styles/docs-legal.css` | `after-legal-terms-1440.png` inspected | FIXED |
| P2-10 | Medium | `/` @ `375px` | `.figure-plate-caption` | Mobile caption pushed `THANATOS / 001` awkwardly right | `margin-left: auto` remained active on small screens | Stacked left-aligned below `640px` in `styles/editorial.css` | `after-home-375.png` inspected | FIXED |
| P2-11 | Low | `/studio/articles/[id]` | Editor copy | Legacy phrasing `"story"` remained in source-manager & archive banner | Incomplete terminology migration | Updated to `"document"` | Verified in source | FIXED |

## Re-Audit Metrics (After Fixes)
- **95 routes audited @ 1440×900** + **10 key templates × 5 additional viewports (`1280/1024/768/390/375`)**
- **`totalDefects: 0`** (0 HTTP ≥400, 0 horizontal overflow, 0 H1 count errors, 0 H1 line overflows, 0 heading skips, 0 wrapped `DRAFT` badges, 0 page/console errors)
- **Web ESLint (`--max-warnings=0`)**: PASS (`0` errors, `0` warnings)
- **Web `tsc --noEmit` + `next build`**: PASS (`174/174` pages)
- **API `tsc --noEmit`**: PASS (`0` errors)
