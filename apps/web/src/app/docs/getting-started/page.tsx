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
    body: "Open /signin?create=1 (or /signup), enter your display name, email address, optional username, and matching password and confirmation of 12–128 characters, and tick the required acknowledgement checkbox confirming you agree to the Terms of Service (/legal/terms) and Privacy Policy (/legal/privacy). Submit remains disabled until the checkbox is checked. Registration normalizes the email and provides a single-use, 30-minute verification link that must be consumed at /verify-email before signing in. If email delivery fails, the API reports the failure; once delivery is restored, request a resend. If OAuth providers (Google, GitHub, IEEE) are enabled by the operator, you may also authenticate with a verified provider identity. Production deployments require ALLOW_PUBLIC_SIGNUP=true (and ALLOW_PASSWORD_SIGNUP=true for password signup).",
    before: "Have access to an email inbox you control and read the draft Terms of Service and Privacy Policy before registering.",
    mistakes: "Attempting to sign in before clicking the emailed verification link, or choosing a password under 12 characters.",
    check: "Verification succeeds when /signin accepts your credentials and redirects into /studio."
  },
  {
    id: "step-2",
    title: "Configure your public profile and privacy settings",
    body: "Open /settings and review your display name, username, biography, location, website, avatar, and profileVisibility (PUBLIC, PRIVATE, or UNLISTED). Decide whether showEmail, searchIndexing, or publicAuthorAttribution should be restricted. Your public author page at /authors/[username] displays only permitted fields and exposes working Follow and Message controls to other signed-in users.",
    before: "Confirm whether you want your byline discoverable by search engines before toggling searchIndexing.",
    mistakes: "Assuming editing your display name changes your permanent @username or forgetting to save individual settings panels.",
    check: "Wait for the confirmation banner after saving, then inspect /authors/[your-username] if set to PUBLIC."
  },
  {
    id: "step-3",
    title: "Understand the three environments",
    body: "Before creating records, distinguish between Studio (/studio — private owner/member work), the Editorial Desk (/editorial-desk — submission review for publication Owners and Editors), and the Public Record (/discover, /research, /editorial, /publications — published items only). Nothing moves across boundaries automatically.",
    before: "Keep confidential source materials exclusively inside Studio investigations rather than unsubmitted publication drafts.",
    mistakes: "Treating a draft inside a publication context as private to only you once you click Submit to editor.",
    check: "Confirm you can navigate between Studio, Editorial Desk, and Discover using the top menu."
  },
  {
    id: "step-4",
    title: "Create your first private investigation",
    body: "In /studio, choose New investigation and give it a clear research question and working description. Investigations are gated strictly by InvestigationMember records; publication editors cannot view an investigation simply because they review a submitted document.",
    before: "Define the scope of inquiry so related sources, notes, and drafts stay logically grouped.",
    mistakes: "Combining unrelated projects into a single investigation, which makes selective reference attachment harder later.",
    check: "Open /studio/investigations/[id] and confirm the Sources, Notes, and Timeline tabs load cleanly."
  },
  {
    id: "step-5",
    title: "Record sources, encrypted notes, and timeline events",
    body: "Inside your investigation, add source titles, URLs, and optional file attachments (served via /files/:fileId/content with authorization checks). Record working notes and chronological events in the Timeline tab. Sensitive fields are encrypted at rest by the API layer, and private notes optionally support device-side AES-256-GCM encryption via Web Crypto (lib/e2e.ts) — remember to export your passphrase-protected recovery key backup from Settings if you enable device encryption.",
    before: "Decide whether you need optional browser-only device encryption and export a recovery key backup if you switch devices.",
    mistakes: "Enabling device-side encryption without saving a recovery backup, which prevents decryption on another browser.",
    check: "Reload the investigation page and verify each persisted source, note, and timeline entry."
  },
  {
    id: "step-6",
    title: "Populate your reference library",
    body: "Open /studio/references to store structured bibliographic entries (authors, title, year, journal/venue, volume, issue, pages, publisher, DOI, URL) or import existing BibTeX records. Only explicitly attached bibliographic fields appear on published documents; private abstracts and notes remain private.",
    before: "Verify author names, publication years, and DOIs before importing large BibTeX files.",
    mistakes: "Expecting private research notes inside a reference entry to appear publicly alongside the citation.",
    check: "Verify newly added or imported references appear in the Reference Library table."
  },
  {
    id: "step-7",
    title: "Create a publication masthead (optional)",
    body: "If you are publishing under a recurring masthead or team, open /studio and choose Create publication (or use the modal on /publications) to establish a Publication with a name, slug, description, kind, and editorial policy. You become the OWNER and can assign EDITOR or CONTRIBUTOR roles via /settings.",
    before: "Choose a stable publication name — the URL slug is derived from it.",
    mistakes: "Confusing a Publication (the recurring editorial home) with an individual Document (a single article, paper, or dataset).",
    check: "Confirm your new masthead appears inside Studio and at /publications/[slug]."
  },
  {
    id: "step-8",
    title: "Start a draft from the canonical template picker",
    body: "Inside /studio, pick any template card from Editorial (Article, Investigation, Essay, Analysis, Interview, Explainer, Opinion, Review) or Research (Research paper, Research note, Working paper, White paper, Technical report, Research brief, Policy brief, Case study, Dataset, Literature review, Review article). Clicking a template calls POST /articles with its structured starter body, contentType, and typeMetadata, and immediately opens /studio/articles/[id] ready to edit.",
    before: "Select the contentType that accurately describes the work rather than using a research label for commentary.",
    mistakes: "Closing the tab while the save indicator still shows Unsaved changes or Saving.",
    check: "Watch the save indicator confirm persistence with an API timestamp before navigating away."
  },
  {
    id: "step-9",
    title: "Preview and attach public references deliberately",
    body: "Use Live preview inside the editor or open /studio/articles/[id]/preview to inspect typography, headings, tables, links, and structured metadata. Attach only the specific sources and bibliography entries safe for readers to see. Inline helper links in the editor jump directly to the matching workflow section in /docs/tutorials/publishing.",
    before: "Audit every publicLabel, publicNote, and publicUrl to confirm no confidential identity or restricted file URL appears.",
    mistakes: "Assuming linked investigation sources are automatically published or redacted for you.",
    check: "Confirm every public reference renders accurately without leaking private context."
  },
  {
    id: "step-10",
    title: "Submit for review or publish directly",
    body: "Independent drafts (with no publication attached) can be published directly with Publish now. Publication-backed drafts must be submitted via Submit to editor, reviewed in /editorial-desk, and approved before publication. Once published, use the post-publish banner's View published article link (built via lib/links.ts) to inspect the live record in /discover or /research.",
    before: "Run one final check on headline, public summary, topics, and references.",
    mistakes: "Trying to publish a publication-backed draft directly before an Owner or Editor marks it APPROVED (returns HTTP 409).",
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
              <p><strong>Before you begin:</strong> {step.before}</p>
              <p>{step.body}</p>
              <p><strong>Common mistake to avoid:</strong> {step.mistakes}</p>
              <div className="t-callout">
                <strong>Expected result</strong>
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
