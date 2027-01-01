import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "User Handbook (17 Chapters)",
  description: "Complete 17-chapter operational handbook covering every reader, author, researcher, editor, and publication workflow in THANATOS."
};

const chapters = [
  { id: "ch-1", title: "Platform orientation and navigation", body: "THANATOS separates public discovery from authenticated workspaces. The sticky 72px header provides four primary navigation domains—Platform, Research, Publications, and Resources—alongside global search (/search), light/dark theme toggle, and account controls. Keyboard users can jump straight to content via the skip link and close drawers or menus with Escape." },
  { id: "ch-2", title: "Accounts, verification, and sign-in methods", body: "Authentication uses server-backed HttpOnly session cookies (fieldnotes_session). Passwords require at least 12 characters and email verification via a single-use, 30-minute hashed token. Optional OAuth providers (Google, GitHub, IEEE) appear only when configured by the operator. Matching email addresses never auto-merge accounts; link providers explicitly from Settings." },
  { id: "ch-3", title: "Reader discovery and filtering", body: "Use /discover to filter published work by keyword, editorial section, format, topic, publication, author username, and publication window (7d, 30d, 365d). Use /research for scholarly and technical formats. Every query maps directly to GET /public/articles with numeric page/pageSize pagination (max 50 per page)." },
  { id: "ch-4", title: "Personal reading feed and following", body: "Follow authors (/authors/[username]), publications (/publications/[slug]), or topics (/topics/[slug]) to populate /following. The feed pulls from GET /reader/feed. Signed-in readers also receive topic-matched recommendations on /discover from GET /reader/recommendations." },
  { id: "ch-5", title: "Likes, reposts, bookmarks, and reader comments", body: "Public article cards support optimistic Like and Repost toggles with automatic rollback if an API request fails. Article pages provide Save article (bookmarks persisted to /bookmarks) and threaded Comments with edit, delete, and reply actions scoped to the comment author. All interactive mutations require a valid session." },
  { id: "ch-6", title: "Direct messaging and notifications", body: "One-to-one persisted conversations live at /messages, backed by /messages/conversations. Opening a thread clears its unread badge and dispatches thanatos:inbox-updated to sync the header indicator. Messaging is encrypted at rest at the application layer—it is not end-to-end encrypted and does not provide WebSocket push delivery or file attachments." },
  { id: "ch-7", title: "Author profiles and public identity", body: "Every author with public visibility receives a profile at /authors/[username] listing display name, bio, location, website, follower/following counts, and published work. Control visibility (PUBLIC, PRIVATE, UNLISTED), showEmail, searchIndexing, and publicAuthorAttribution from /settings/privacy." },
  { id: "ch-8", title: "Research Studio overview", body: "Studio (/studio) is your private command center summarizing investigations, drafts, publications, and research projects. Use Studio filter bars to locate work by keyword or lifecycle status without affecting stored records. Private search (/studio/search) searches only records you are authorized to access." },
  { id: "ch-9", title: "Investigations and collaborative access", body: "Investigations (/studio/investigations/[id]) group sources, notes, and timelines under strict InvestigationMember authorization. Owners can add or remove members and assign roles independently of publication roles. Reviewing an article in the Editorial Desk never grants access to its underlying investigation." },
  { id: "ch-10", title: "Source records, file uploads, and scanning", body: "Attach URLs, interviews, public records, or files to any investigation source. Uploaded files pass through POST /files/:sourceId, are checked for signature validity, encrypted before storage (local or Azure Blob), and served only through authorized GET /files/:fileId/content. Extracted text is accessible via GET /files/:fileId/extracted-text where supported." },
  { id: "ch-11", title: "Working notes and chronological timelines", body: "Use investigation Notes for ongoing synthesis and analysis. Note contents are stored encrypted at rest at the application layer. Use the Timeline tab to record dated events, filings, correspondence, and milestones in chronological order so complex investigations stay reconstructible." },
  { id: "ch-12", title: "Reference library and BibTeX bibliography", body: "Maintain reusable bibliographic records in /studio/references. Add entries manually or import BibTeX via POST /references/import/bibtex, and export supported formats via GET /references/export/:format. When editing an article, attach saved references to the bibliography with optional citation keys." },
  { id: "ch-13", title: "Typed documents and structured metadata", body: "THANATOS supports editorial types (STORY, ARTICLE, INVESTIGATION, INTERVIEW, ESSAY, ANALYSIS, OPINION, REVIEW, EXPLAINER) and research types (RESEARCH_PAPER, RESEARCH_NOTE, WHITE_PAPER, TECHNICAL_REPORT, RESEARCH_BRIEF, POLICY_BRIEF, WORKING_PAPER, CASE_STUDY, DATASET, LITERATURE_REVIEW, REVIEW_ARTICLE). Type metadata fields (abstract, keywords, methodology, findings, limitations) assist clarity without acting as automated peer review." },
  { id: "ch-14", title: "Rich-text editing, media, and version history", body: "The Tiptap editor supports headings, emphasis, inline code, code blocks, blockquotes, lists, links, tables, images, and undo/redo. Cover images upload to POST /media/articles/:articleId/cover (JPEG, PNG, WebP). Saving records API confirmation timestamps and retains historical ArticleVersion snapshots when published material is revised." },
  { id: "ch-15", title: "Publications, mastheads, and roles", body: "A Publication is a persistent editorial home distinct from any single Document. Create a publication in /studio?create=publication, configure its editorial policy, and manage members (OWNER, EDITOR, CONTRIBUTOR) or transfer ownership via /settings. Mastheads appear publicly at /publications/[slug]." },
  { id: "ch-16", title: "Editorial Desk, review, and scheduling", body: "Publication-backed submissions route to /editorial-desk. Owners and Editors can mark submissions IN_REVIEW, request revisions (REVISION_REQUESTED), APPROVE, or REJECT with recorded review comments. Approved documents can be published immediately or scheduled via POST /articles/:id/schedule." },
  { id: "ch-17", title: "Corrections, unpublishing, exports, and support", body: "Maintain public integrity after release by recording dated corrections (FACTUAL, CLARIFICATION, UPDATE, RETRACTION) via POST /articles/:id/corrections. Authorized managers can unpublish work when necessary. For account exports, deletion requests, or support tickets (TH- references), use /settings and /support." }
];

export default function TutorialsHandbookPage() {
  return (
    <DocsShell
      eyebrow="USER HANDBOOK"
      title="Complete 17-chapter user handbook."
      lede="End-to-end operational documentation for readers, investigators, authors, researchers, and editors using THANATOS."
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Documentation", href: "/docs" },
        { label: "User handbook" }
      ]}
      toc={chapters.map((ch, idx) => ({ id: ch.id, label: `${String(idx + 1).padStart(2, "0")}. ${ch.title}` }))}
      meta={[
        { label: "Chapters", value: "17" },
        { label: "Deep dive", value: "Publishing lifecycle →" },
        { label: "Last verified", value: "2027-01-01" }
      ]}
      prev={{ label: "Getting started (10 steps)", href: "/docs/getting-started" }}
      next={{ label: "Publishing lifecycle", href: "/docs/tutorials/publishing" }}
    >
      <div className="t-doc-sections">
        {chapters.map((ch, idx) => (
          <section className="t-doc-section" id={ch.id} key={ch.id}>
            <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>
            <div>
              <h2>{ch.title}</h2>
              <p>{ch.body}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="t-crosslinks">
        <h3>Continue reading</h3>
        <div className="t-crosslinks-list">
          <Link href="/docs/tutorials/publishing">9-stage publishing lifecycle</Link>
          <Link href="/docs/account">Account &amp; security operations</Link>
          <Link href="/docs/troubleshooting">Troubleshooting matrix</Link>
          <Link href="/standards/editorial">13 editorial standards</Link>
        </div>
      </div>
    </DocsShell>
  );
}
