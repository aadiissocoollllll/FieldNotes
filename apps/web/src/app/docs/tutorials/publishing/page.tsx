import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "Publishing Lifecycle & Format Workflows",
  description: "The nine-stage publishing lifecycle in THANATOS plus dedicated workflows for seven core document formats."
};

const stages = [
  ["01", "Ideation & private inquiry", "Private", "Open an investigation or research project. Define the central question, scope, and initial source hypotheses inside membership-gated Studio views."],
  ["02", "Draft creation", "DRAFT", "Create a typed document in Studio (/studio/articles or a typed collection). The API assigns an owner ID, status DRAFT, and working slug."],
  ["03", "Authoring & structured metadata", "DRAFT", "Compose in the Tiptap editor, populate format-appropriate metadata (abstract, keywords, methodology, findings, limitations), and upload an optional cover image."],
  ["04", "Reference & bibliography attachment", "DRAFT", "Select specific public references (label, note, URL) and saved bibliography records with optional citation keys. Verify no private note or confidential identity leaks."],
  ["05", "Preview & self-audit", "DRAFT", "Open /studio/articles/[id]/preview to inspect rendered hierarchy, tables, links, and metadata alignment. Confirm API save confirmation before proceeding."],
  ["06", "Submission to publication", "SUBMITTED", "For publication-backed work, click Submit to editor. A Submission record is created and delivered to the target Publication's /editorial-desk queue."],
  ["07", "Editorial review & revision", "IN_REVIEW / REVISION_REQUESTED", "An Owner or Editor reviews the submitted text, records comments, and either requests revisions (unlocking editing for the author), rejects (returning to DRAFT), or approves."],
  ["08", "Approval & scheduling", "APPROVED / SCHEDULED", "Approved documents may be published immediately or scheduled for timed release via POST /articles/:id/schedule (processed by the worker queue)."],
  ["09", "Publication, discovery & corrections", "PUBLISHED", "POST /articles/:id/publish sets status PUBLISHED, records a version snapshot, emits a feed event outbox entry, notifies followers, and indexes the document in /discover. Post-publication edits record dated corrections and preserve prior versions."]
];

const formatWorkflows = [
  {
    id: "editorial-article",
    title: "Editorial article",
    type: "ARTICLE / STORY",
    steps: [
      "Frame a clear news peg, reporting question, or analytical thesis in the headline and dek.",
      "Assign the matching editorial section (e.g., NEWS_REPORTING, TECHNOLOGY, ENVIRONMENT_SOCIETY) and format.",
      "Ground factual claims with explicit public references attached deliberately from your investigation sources.",
      "Submit to your publication's Editorial Desk (or publish independently if no masthead is attached) and attach dated corrections for any subsequent factual update."
    ]
  },
  {
    id: "investigation",
    title: "Investigation",
    type: "INVESTIGATION",
    steps: [
      "Create a private investigation workspace first and store all primary records, encrypted notes, and timeline milestones there.",
      "Cross-check source files, document right-of-reply efforts, and note unresolved factual gaps explicitly inside private notes.",
      "When drafting the public INVESTIGATION document, select only disclosable evidence as public references—never copy raw confidential identifiers into publicLabel or publicNote.",
      "Route through senior editorial review before publication and retain every version snapshot once public."
    ]
  },
  {
    id: "research-note",
    title: "Research note",
    type: "RESEARCH_NOTE",
    steps: [
      "State the bounded question, observation, or methodological detail concisely in the opening summary.",
      "Record the exact context, dates, and evidence supporting the observation.",
      "Highlight limitations, counter-examples, and open questions clearly so readers do not mistake a note for a settled study.",
      "Label the document accurately as RESEARCH_NOTE and attach supporting bibliography entries."
    ]
  },
  {
    id: "research-paper",
    title: "Research paper",
    type: "RESEARCH_PAPER",
    steps: [
      "Populate structured metadata: abstract, keywords, research question, methodology, findings, and limitations.",
      "Link saved reference records via Studio → References (manual or BibTeX import) with consistent citation keys.",
      "Separate empirical observations, analytical interpretation, and study limitations into distinct headings.",
      "Do not represent a RESEARCH_PAPER classification as peer-reviewed unless the publishing masthead independently conducts and documents formal peer review."
    ]
  },
  {
    id: "technical-report",
    title: "Technical report",
    type: "TECHNICAL_REPORT",
    steps: [
      "Specify system scope, version, environment assumptions, hardware/software conditions, and evaluation criteria.",
      "Document architecture, implementation details, failure modes, and measurement methodology reproducibly.",
      "Include tabular results, code snippets, and diagrams where relevant, verifying formatting inside Preview.",
      "State operational constraints and update the record via versioned revisions or corrections if systems change."
    ]
  },
  {
    id: "white-paper",
    title: "White paper",
    type: "WHITE_PAPER",
    steps: [
      "Start in /studio/white-papers and draft executive summary, problem statement, scope, methodology, analysis, findings, limitations, and recommendations.",
      "Name the intended audience and distinguish evidence from strategic or policy recommendations.",
      "Add inline citations and a clearly titled References section; verify every link resolves before submission.",
      "Publish via an authorized masthead or independent byline, noting that WHITE_PAPER indicates document format rather than institutional endorsement."
    ]
  },
  {
    id: "dataset",
    title: "Dataset record",
    type: "DATASET",
    steps: [
      "Clarify whether the public entry provides metadata only or links to downloadable data assets hosted externally.",
      "Document collection methodology, time range, geographic/population boundary, schema fields, and missing data.",
      "State provenance, consent/privacy considerations, licensing terms, and known restrictions on reuse.",
      "Record version numbers explicitly and issue update notices when rows, schemas, or cleaning rules change."
    ]
  }
];

export default function PublishingTutorialsPage() {
  return (
    <DocsShell
      eyebrow="PUBLISHING LIFECYCLE"
      title="Nine stages and seven format workflows."
      lede="How a document moves from private inquiry to public record on THANATOS, and how to structure each major format accurately."
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Documentation", href: "/docs" },
        { label: "User handbook", href: "/docs/tutorials" },
        { label: "Publishing lifecycle" }
      ]}
      toc={[
        { id: "lifecycle", label: "9-stage lifecycle" },
        ...formatWorkflows.map((f) => ({ id: f.id, label: f.title })),
        { id: "worked-examples", label: "Worked examples" }
      ]}
      meta={[
        { label: "Stages", value: "09" },
        { label: "Format guides", value: "07" },
        { label: "State authority", value: "Express API" }
      ]}
      prev={{ label: "User handbook (17 chapters)", href: "/docs/tutorials" }}
      next={{ label: "Account & security operations", href: "/docs/account" }}
    >
      <section className="t-doc-section" id="lifecycle">
        <span className="t-doc-section-index">00</span>
        <div>
          <h2>The nine-stage publishing lifecycle</h2>
          <p>Every transition is validated server-side against user ownership and publication role permissions.</p>
          <div className="t-table-wrap">
            <table className="t-table">
              <thead>
                <tr><th>#</th><th>Stage</th><th>State</th><th>Description</th></tr>
              </thead>
              <tbody>
                {stages.map(([num, name, state, desc]) => (
                  <tr key={num}>
                    <td><code>{num}</code></td>
                    <td><strong>{name}</strong></td>
                    <td><code>{state}</code></td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="t-callout">
            <strong>Direct link after publishing</strong>
            <p>Inside the editor, publishing sets status to <code>PUBLISHED</code> and displays a confirmation banner with a direct <strong>View published article ↗</strong> link generated by the canonical <code>articleHref()</code> helper.</p>
          </div>
        </div>
      </section>

      <div className="t-doc-sections">
        {formatWorkflows.map((wf, idx) => (
          <section className="t-doc-section" id={wf.id} key={wf.id}>
            <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>
            <div>
              <span className="t-eyebrow t-eyebrow-plain" style={{ marginBottom: "0.4rem" }}>{wf.type}</span>
              <h2>{wf.title}</h2>
              <ol>
                {wf.steps.map((step, sIdx) => (
                  <li key={sIdx}>{step}</li>
                ))}
              </ol>
            </div>
          </section>
        ))}
      </div>

      <section className="t-doc-section" id="worked-examples">
        <span className="t-doc-section-index">08</span>
        <div>
          <h2>Worked examples</h2>
          <p>The two abbreviated templates below show how structured fields and prose complement each other without duplicating text.</p>
          <div className="t-callout">
            <strong>Example A — Research Note (RESEARCH_NOTE)</strong>
            <p><strong>Title:</strong> Observations on municipal budget CSV formatting (FY 2024–2026)</p>
            <p><strong>Question / focus:</strong> Do quarterly PDF-to-CSV disclosures preserve consistent account codes across fiscal years?</p>
            <p><strong>Observations:</strong> In 3 of 12 quarterly files, department sub-codes shifted from 4-digit to 5-digit strings without a published crosswalk table. Totals reconcile once mapped manually.</p>
            <p><strong>Open questions:</strong> Whether the coding change reflects an accounting software migration or manual re-entry. Follow-up records request pending.</p>
            <p><strong>References:</strong> Attach the three public municipal disclosure URLs explicitly via the public reference panel; keep correspondence logs private in the investigation workspace.</p>
          </div>
          <div className="t-callout">
            <strong>Example B — Editorial Article (ARTICLE)</strong>
            <p><strong>Kicker:</strong> Public Records</p>
            <p><strong>Headline:</strong> How three agencies revised archive retention rules without public notice</p>
            <p><strong>Subtitle:</strong> Internal policy memos obtained over four months document shifts in email deletion schedules.</p>
            <p><strong>Body structure:</strong> Opening finding → Historical context → Documented policy timeline → Agency responses and right of reply → Unresolved questions.</p>
            <p><strong>Correction plan:</strong> If an agency releases updated schedules after publication, add a dated <code>UPDATED_INFORMATION</code> notice preserving the prior snapshot in revision history.</p>
          </div>
        </div>
      </section>

      <div className="t-crosslinks">
        <h3>Related guides</h3>
        <div className="t-crosslinks-list">
          <Link href="/documentation/white-papers">Dedicated white-paper guide</Link>
          <Link href="/editorial-desk">Open Editorial Desk</Link>
          <Link href="/standards/editorial">13 editorial standards</Link>
          <Link href="/publications">Publication directory</Link>
        </div>
      </div>
    </DocsShell>
  );
}
