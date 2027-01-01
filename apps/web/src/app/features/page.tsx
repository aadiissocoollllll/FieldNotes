import type { Metadata } from "next";
import Link from "next/link";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Features",
  description: "Detailed directory of implemented THANATOS capabilities across research, editorial, publishing, privacy, discovery, and portability."
};

const SECTIONS = [
  {
    eyebrow: "01 / RESEARCH ENVIRONMENTS",
    title: "Structured research formats and metadata",
    body: [
      "THANATOS supports eleven research content types—Research paper, Research note, Working paper, White paper, Technical report, Research brief, Policy brief, Case study, Dataset, Literature review, and Review article—each with tailored starter sections and structured typeMetadata fields.",
      "Dedicated Studio reference libraries store reusable bibliographic records manually or via BibTeX import. When preparing a document for release, authors attach explicit citation entries with optional citation keys rather than exposing private reference notes."
    ],
    href: "/research",
    cta: "Browse research formats"
  },
  {
    eyebrow: "02 / EDITORIAL ENVIRONMENTS",
    title: "Reporting, analysis, and review queues",
    body: [
      "Eight editorial templates—Article, Investigation, Essay, Analysis, Interview, Explainer, Opinion, and Review—provide clean opening structure, kicker/pull-quote metadata, and direct links to format guidance inside the publishing handbook.",
      "Publications operate independent Editorial Desks where Owners and Editors review submitted manuscripts, leave comments, request revisions, approve, reject, or schedule timed releases without gaining access to underlying private investigations."
    ],
    href: "/editorial",
    cta: "Explore editorial environment"
  },
  {
    eyebrow: "03 / PUBLISHING & RECORD",
    title: "Documents distinct from publications",
    body: [
      "A Document retains its own authorship, type, revision history, and citation record while belonging to at most one Publication masthead. Independent authors can publish directly without creating a publication.",
      "Post-publication edits preserve prior snapshots in ArticleVersion history and attach formal dated correction notices (factual, clarification, updated information, typographical, or retraction) prominently above the text."
    ],
    href: "/publications",
    cta: "Browse publications"
  },
  {
    eyebrow: "04 / PRIVATE WORKSPACES",
    title: "Isolated investigations, encryption, and recovery",
    body: [
      "Investigations group sources, uploaded files, working notes, and chronological timelines behind explicit InvestigationMember authorization. Sensitive text fields are encrypted at rest by the API layer.",
      "Private notes and direct messages also offer optional device-side AES-256-GCM encryption via Web Crypto (lib/e2e.ts). Because automated cross-device key exchange is not deployed, users who enable device encryption must export a passphrase-protected recovery key backup from Settings."
    ],
    href: "/studio",
    cta: "Open Research Studio"
  },
  {
    eyebrow: "05 / DISCOVERY & SOCIAL",
    title: "Multi-signal public record and direct profiles",
    body: [
      "Public discovery (/discover) filters published work by keyword, section, format, topic, publication, author, and publication window. Signed-in readers receive a personal Following feed and recommendations computed strictly from public signals.",
      "Author profiles (/authors/[username]) provide working Follow/Following toggles with optimistic rollback, real follower/following/document counts, and direct Message buttons that create or open persisted conversations."
    ],
    href: "/discover",
    cta: "Explore public record"
  },
  {
    eyebrow: "06 / IDENTITY & PORTABILITY",
    title: "Account controls, sessions, exports, and honest limits",
    body: [
      "Authentication uses HttpOnly session cookies, 12+ character passwords with 30-minute single-use email verification, optional operator-configured OAuth (Google, GitHub, IEEE) with explicit linking, active session inspection/revocation, and sign-out-everywhere.",
      "Account Settings includes self-service data export requests and account deletion requests with a cancellation grace period. Public REST SDKs and webhook delivery are not currently implemented; application endpoints are documented transparently under /developers."
    ],
    href: "/docs/account",
    cta: "Account & security docs"
  }
];

export default function FeaturesPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="FEATURE DIRECTORY"
        title={<>Tools built for careful <em>research and publishing.</em></>}
        lead="An accurate directory of implemented capabilities and explicit boundaries—distinguishing live workflows from features that are not yet published."
        actions={
          <>
            <Link href="/signin?create=1" className="tn-btn tn-btn-primary">Create an account ↗</Link>
            <Link href="/docs/tutorials" className="tn-btn">Read 17-chapter handbook</Link>
          </>
        }
      />

      {SECTIONS.map((sec, idx) => (
        <SectionBlock key={sec.eyebrow} eyebrow={sec.eyebrow} title={sec.title} tone={idx % 2 === 1 ? "subtle" : "default"}>
          <div className="tn-prose-columns">
            {sec.body.map((para, pIdx) => <p key={pIdx}>{para}</p>)}
          </div>
          <div style={{ marginTop: "1.5rem" }}>
            <Link href={sec.href} className="tn-btn tn-btn-sm">{sec.cta} ↗</Link>
          </div>
        </SectionBlock>
      ))}

      <SectionBlock eyebrow="QUICK MATRIX" title="Implementation status at a glance." tone="subtle">
        <FeatureGrid columns={3}>
          <CapabilityCard badge="Available" title="Private investigations" description="Members-only sources, notes, timeline events, and encrypted file attachments." href="/studio" cta="Open Studio" />
          <CapabilityCard badge="Available" title="Templates & draft editor" description="19 editorial and research templates with auto-open draft editor, autosave, and local recovery." href="/studio" cta="Try templates" />
          <CapabilityCard badge="Not implemented" title="Public SDK & webhooks" description="The API at /api/v1 serves the web application; no external SDK or webhook contract is published." href="/developers" cta="Developer reference" />
        </FeatureGrid>
      </SectionBlock>
    </main>
  );
}
