export type ChangelogRelease = {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: string[];
};

export const productChangelog: ChangelogRelease[] = [
  {
    version: "1.4.0",
    date: "2027-01-01",
    title: "Institutional Rebuild: Feeds, Messaging, Editorial Desk & Design System",
    summary: "Complete architectural rebuild consolidating the design system, hardening backend endpoints, upgrading reading/writing experiences, and expanding the documentation, theory, and draft legal corpus.",
    changes: [
      "Modular CSS design system (tokens, shell, editorial, docs-legal, workspace, product) with fluid clamp spacing, hairline rules, 2px max radius, and full light/dark mode parity.",
      "Consolidated 5-domain navigation (Platform, Research, Publications, Resources, Workspace) with global Cmd/Ctrl+K Command Palette, NotificationBell dropdown, and Messages unread badge.",
      "Rebuilt /messages two-pane inbox with conversation search, day-grouped messages, optimistic send with rollback/retry, polling with backoff, pause on hidden tabs, and canonical /conversations API aliases.",
      "Upgraded /following and /discover with multi-signal tabs (For you, Following, Latest, Research, Editorial), URL-synced filters, FilterDrawer, infinite scroll, card/compact view toggle, scroll restoration, 'Why am I seeing this?' disclosures, and empty-state suggestions.",
      "Added /editorial-desk review queue with status/search filters, editor assignment, review comments, approve, request revisions, reject, reopen, and publish actions — fixing authorized publication editor publishing.",
      "Fixed nested route registration bug by moving /public/authors/:username/followers and /following to top-level public routes, and fixed non-UUID slug lookup errors on publication follow routes.",
      "Added /articles/:id/duplicate, /articles/:id/archive, /public/publications/:slug/feed.xml RSS feeds, and /public/articles/:id/citation BibTeX/RIS export endpoints.",
      "Upgraded Studio with onboarding checklist, 7 starter templates, offline localStorage draft recovery banner, live preview pane toggle, and post-publish confirmation banner.",
      "Upgraded article reader with sticky auto-generated TOC, BibTeX/RIS/APA citation export popover, local reading history tracker, keyboard shortcuts (j/k next/prev), comments, and next/previous/related reading.",
      "Added optional device-side AES-256-GCM encryption for direct messages (`e2eCiphertext`, `e2eNonce`, `e2eAlgorithm` on Message with migration SQL), preserving backwards-compatible server-encrypted plaintext messaging while storing only ciphertext when device E2E mode is enabled, plus clear lock indicators and recovery-backup guidance on both messages and private research notes.",
      "Fixed all 24 TypeScript errors across legal alias pages (new LegalDocumentView component), theory essay pages (typed TheorySection/TheoryEssay schema and 6 multi-section essays), and Discover/Following feed aliases (shared DiscoverView/FollowingView components eliminating forbidden route-page imports).",
      "Added complete light/dark CSS styling for the institutional docs shell (`.t-docs-*`, `.t-doc-*`, `.t-breadcrumbs`, `.t-callout`, `.t-crosslinks`) so /docs/* and /theory/[slug] match the unified design system.",
      "Added permanent redirects in next.config.ts for /editorial-workflow → /publishing, /getting-started → /docs/getting-started, and /legal/security-disclosure → /legal/security, eliminating all dead static internal links.",
      "Added /trust, /changelog, expanded /theory essays, and enriched /legal/* corpus (17 draft governance documents including Transparency & Governance Report) clearly marked 'Status: Draft — pending operator confirmation'."
    ]
  },
  {
    version: "1.3.0",
    date: "2026-12-30",
    title: "Structured Research Types, Bibliography & Account Lifecycle",
    summary: "Foundation for scholarly publishing types, private reference library, data exports, account deletion grace periods, and OAuth provider linking.",
    changes: [
      "Added structured editors for research papers, research notes, white papers, technical reports, policy briefs, case studies, datasets, literature reviews, and review articles.",
      "Added BibTeX/RIS/CSL reference import/export and article bibliography linking.",
      "Added account settings with session revocation, sign-out-everywhere, data exports, and deletion grace-period requests.",
      "Added encrypted private investigation workspaces with sources, file uploads, notes, and timelines."
    ]
  }
];
