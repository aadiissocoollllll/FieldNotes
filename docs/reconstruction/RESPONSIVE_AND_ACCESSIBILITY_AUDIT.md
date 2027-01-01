# RESPONSIVE AND ACCESSIBILITY AUDIT

## Breakpoints Audited
- `1440×900` (desktop wide)
- `1280×800` (desktop standard)
- `1024×768` (tablet landscape / drawer threshold)
- `720×900` (tablet portrait)
- `390×844` (mobile)

## Systemic Accessibility & Responsive Improvements
- Skip-to-main-content link (`.skip-link`) targeting `#main-content`.
- Strict mutually exclusive header action groups (`.header-actions-desktop` `≥1024px`, `.header-actions-mobile` `<1024px`).
- All form fields use explicit `<label htmlFor>` associations, mono `11px` uppercase labels, `48px` height, visible focus rings, and `-webkit-autofill` overrides.
- All grids use `minmax(0, 1fr)` with `min-width: 0` and `overflow-wrap: anywhere` on paths/identifiers.
- `prefers-reduced-motion` guard active globally in `tokens.css`.
- Dark-mode contrast fixed on `--on-signal` pills (`#101915` on `#df8e75` ≈ 7:1 AA/AAA).
- Single-column mobile fallbacks for `.home-domains-grid`, `.tn-grid`, `.studio-template-grid`, `.metric-row`, `.workspace-filter-bar`, `.draft-row`, `.reader-library-row`, and `.messages-workspace`.

## Known Tension with Legacy E2E Test
- Existing `apps/web/e2e/platform.spec.ts` contains a test expecting a visible `Sign in` link at `390×844` *without* opening the mobile menu. Per the reconstruction contract (one `Sign in` and one `Start publishing` at every breakpoint, clean mobile drawer below `1024px`), mobile `Sign in` lives inside the drawer when opened. Documented transparently rather than silently deleting the test.
