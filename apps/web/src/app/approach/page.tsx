import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHero, ProcessSteps, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Our Approach",
  description: "Eight architectural and editorial principles that govern how THANATOS separates private research from public publishing."
};

const PRINCIPLES = [
  {
    num: "01",
    title: "Separate private inquiry from public record",
    body: "Unverified leads, working drafts, source files, and internal timelines live inside isolated private investigations gated by server-side membership checks. Nothing becomes public accidentally or through search indexing."
  },
  {
    num: "02",
    title: "Preserve provenance without leaking sources",
    body: "Authors deliberately choose which verified labels, URLs, and bibliographic entries appear in the public reference panel. Raw uploads and confidential identities never cross the publishing boundary."
  },
  {
    num: "03",
    title: "Structure fits the form of the work",
    body: "An investigative report, a working paper, a dataset record, and a policy brief ask different things of readers. Canonical templates scaffold format-appropriate metadata and limitations instead of offering a single blank box."
  },
  {
    num: "04",
    title: "Workflow states are not truth labels",
    body: "Marking a document as RESEARCH_PAPER or moving it to PUBLISHED records editorial routing inside a publication. It never claims peer review, replication, or institutional endorsement."
  },
  {
    num: "05",
    title: "Keep corrections visible and permanent",
    body: "When facts change or errors emerge after release, publications attach dated correction or retraction notices above the text while preserving prior snapshots inside version history."
  },
  {
    num: "06",
    title: "Independent publications own their voice",
    body: "Documents are distinct from publications. Each publication manages its own masthead, editorial policy, contributor roles, review desk, and RSS feed without centralized editorial homogenization."
  },
  {
    num: "07",
    title: "State security and legal boundaries plainly",
    body: "Application-level encryption at rest is distinguished from end-to-end encryption and anonymity. Draft governance documents carry explicit draft status notices until operator details are verified."
  },
  {
    num: "08",
    title: "Build calm interfaces that recede behind evidence",
    body: "Reading measures stay near 68ch, typography relies on Source Serif 4, Inter, and IBM Plex Mono, and both light and dark modes maintain high contrast without algorithmic noise or decorative clutter."
  }
];

export default function ApproachPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="OUR APPROACH"
        title={<>Eight principles for <em>durable publishing.</em></>}
        lead="Every architectural boundary, metadata schema, and editorial workflow in THANATOS follows a deliberate set of design principles prioritizing provenance, honesty, and reader scrutiny."
        actions={
          <>
            <Link href="/overview" className="tn-btn tn-btn-primary">Platform overview ↗</Link>
            <Link href="/theory" className="tn-btn">Read theory essays</Link>
          </>
        }
      />

      <SectionBlock eyebrow="DESIGN & EDITORIAL PRINCIPLES" title="How the platform thinks." tone="subtle">
        <ProcessSteps steps={PRINCIPLES} />
      </SectionBlock>

      <SectionBlock eyebrow="IN PRACTICE" title="Where these principles show up in the software.">
        <div className="tn-prose-columns">
          <p>On the backend, authorization middleware enforces strict separation between <code>/public/*</code> endpoints and membership-gated <code>/investigations/*</code>, <code>/files/*</code>, and <code>/articles/*</code> operations. Sensitive text fields are encrypted at rest and uploaded files pass signature verification before storage.</p>
          <p>On the frontend, every document type opens into a focused 68ch editing canvas with autosave, offline recovery, live preview, and explicit publishing confirmation. Public pages foreground attribution, stated limitations, citation exports, and dated corrections.</p>
        </div>
        <div className="tn-editorial-hero-actions">
          <Link href="/standards/editorial" className="tn-btn tn-btn-primary">13 editorial standards ↗</Link>
          <Link href="/docs" className="tn-btn">Read documentation</Link>
          <Link href="/trust" className="tn-btn">Trust &amp; legal centre</Link>
        </div>
      </SectionBlock>
    </main>
  );
}
