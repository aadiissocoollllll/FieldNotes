import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "Getting Started",
  description: "A ten-step operational guide to configuring your account, organizing private research, and publishing on THANATOS."
};

const steps = [
  {
    id: "step-1",
    title: "Create and verify your account",
    body: "Open /signup (or /signin?create=1) and register with a name, email address, and password of at least 12 characters—or use a configured OAuth provider such as Google or GitHub. Password registration sends a single-use verification link that must be consumed before signing in. Note: in production environments, public signup requires ALLOW_PUBLIC_SIGNUP=true and password signup additionally requires ALLOW_PASSWORD_SIGNUP=true.",
    check: "Verification succeeds when /signin accepts your credentials and redirects into /studio."
  },
  {
    id: "step-2",
    title: "Configure your public profile and privacy settings",
    body: "Open /settings and review your display name, username, biography, location, website, avatar, and profileVisibility (PUBLIC, PRIVATE, or UNLISTED). Decide whether email or search indexing should be disabled. Your public author page at /authors/[username] reflects only fields allowed by these settings.",
    check: "Wait for the confirmation banner after saving, then inspect /authors/[your-username] if set to PUBLIC."
  },
  {
    id: "step-3",
    title: "Understand the three environments",
    body: "Before creating records, distinguish between Studio (/studio — private owner/member work), the Editorial Desk (/editorial-desk — submission review for publication Owners and Editors), and the Public Record (/discover, /research, /editorial, /publications — published items only). Nothing moves across boundaries automatically.",
    check: "Confirm you can navigate between Studio, Editorial Desk, and Discover using the top menu."
  },
  {
    id: "step-4",
    title: "Create your first private investigation",
    body: "In /studio, choose New Investigation and give it a clear research question and working description. Investigations are gated strictly by InvestigationMember records; publication editors cannot view an investigation simply because they review a submitted article.",
    check: "Open /studio/investigations/[id] and confirm the Sources, Notes, and Timeline tabs load cleanly."
  },
  {
    id: "step-5",
    title: "Record sources, encrypted notes, and timeline events",
    body: "Inside your investigation, add source titles, URLs, and optional file attachments (served via /files/:fileId/content with authorization checks). Record working notes and chronological events in the Timeline tab so your sequence of inquiry stays intact.",
    check: "Reload the investigation page and verify each persisted source, note, and timeline entry."
  },
  {
    id: "step-6",
    title: "Populate your reference library",
    body: "Open /studio/references to store structured bibliographic entries (authors, title, year, journal/venue, volume, issue, pages, publisher, DOI, URL) or import existing BibTeX records. Only explicitly attached bibliographic fields appear on published articles; private notes stay private.",
    check: "Verify newly added or imported references appear in the Reference Library table."
  },
  {
    id: "step-7",
    title: "Create a publication masthead (optional)",
    body: "If you are publishing under a recurring masthead or team, open /studio?create=publication to establish a Publication with a name, slug, description, and editorial policy. You become the OWNER and can assign EDITOR or CONTRIBUTOR roles via /settings.",
    check: "Confirm your new masthead appears inside Studio and at /publications/[slug]."
  },
  {
    id: "step-8",
    title: "Draft a typed document in the editor",
    body: "Create a draft from /studio or a typed collection (such as /studio/white-papers, /studio/research-papers, or /studio/articles). Choose the contentType that accurately represents the work, supply a headline, dek/subtitle, excerpt, structured type metadata, body text via Tiptap, and an optional cover image.",
    check: "Watch the save indicator confirm persistence with a timestamp from the API before navigating away."
  },
  {
    id: "step-9",
    title: "Preview and attach public references deliberately",
    body: "Use Preview (/studio/articles/[id]/preview) to inspect typography, hierarchy, tables, links, and metadata. Attach only the specific sources and bibliography entries you intend readers to see. Double-check that confidential source names or private URLs do not appear in publicLabel or publicNote fields.",
    check: "Confirm every public reference renders accurately without leaking private context."
  },
  {
    id: "step-10",
    title: "Submit for review or publish directly",
    body: "Independent drafts (with no publication attached) can be published directly with Publish now. Publication-backed drafts must be submitted via Submit to editor, reviewed in /editorial-desk, and approved before publication. Once published, use the View published article banner to inspect the live page and verify it appears in /discover.",
    check: "Open the public URL in a separate tab and confirm status, metadata, references, and discoverability."
  }
];

export default function GettingStartedPage() {
  return (
    <DocsShell
      eyebrow="GETTING STARTED"
      title="Ten steps from account to published record."
      lede="A concrete operational walkthrough covering account verification, private investigation setup, bibliography management, typed drafting, editorial review, and public verification."
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Documentation", href: "/docs" },
        { label: "Getting started" }
      ]}
      toc={steps.map((s, idx) => ({ id: s.id, label: `${String(idx + 1).padStart(2, "0")}. ${s.title}` }))}
      meta={[
        { label: "Steps", value: "10" },
        { label: "Prerequisites", value: "Verified account" },
        { label: "Audience", value: "Authors, researchers, editors" }
      ]}
      prev={{ label: "Documentation home", href: "/docs" }}
      next={{ label: "User handbook (17 chapters)", href: "/docs/tutorials" }}
    >
      <div className="t-doc-sections">
        {steps.map((step, idx) => (
          <section className="t-doc-section" id={step.id} key={step.id}>
            <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>
            <div>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
              <div className="t-callout">
                <strong>Verification check</strong>
                <p>{step.check}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
      <div className="t-crosslinks">
        <h3>Next destinations</h3>
        <div className="t-crosslinks-list">
          <Link href="/studio">Open Research Studio</Link>
          <Link href="/editorial-desk">Open Editorial Desk</Link>
          <Link href="/docs/tutorials/publishing">Publishing lifecycle</Link>
          <Link href="/docs/account">Account &amp; security</Link>
        </div>
      </div>
    </DocsShell>
  );
}
