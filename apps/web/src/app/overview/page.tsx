import type { Metadata } from "next";
import Link from "next/link";
import { AudienceList, CapabilityCard, EditorialHero, FeatureGrid, ProcessSteps, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Platform overview",
  description: "How THANATOS connects private research, editorial review, structured publishing, and public discovery."
};

const CAPABILITIES = [
  { index: "01 / RESEARCH", icon: "⌕", title: "Research environments", description: "Structured templates for papers, notes, working papers, white papers, technical reports, policy briefs, case studies, datasets, and reviews—paired with bibliography imports and explicit limitation fields.", href: "/research", cta: "Explore research" },
  { index: "02 / EDITORIAL", icon: "E", title: "Editorial environments", description: "Dedicated workflows for articles, investigations, essays, analysis, interviews, explainers, opinion, and reviews with explicit editorial roles and review queues.", href: "/editorial", cta: "Explore editorial" },
  { index: "03 / PUBLISHING", icon: "P", title: "Publishing lifecycle", description: "Nine server-enforced states from DRAFT to PUBLISHED, version snapshots, scheduled releases, RSS feeds, and formal dated correction notices.", href: "/docs/tutorials/publishing", cta: "View lifecycle" },
  { index: "04 / DISCOVERY", icon: "D", title: "Public discovery", description: "Filterable public record across sections, formats, topics, publications, and authors, plus signed-in recommendations that never read private workspace records.", href: "/discover", cta: "Browse public record" },
  { index: "05 / WORKSPACES", icon: "◇", title: "Private workspaces", description: "Membership-gated investigations, sources, file uploads, notes, and timelines isolated strictly from public endpoints and publication editors.", href: "/studio", cta: "Open Studio" },
  { index: "06 / GOVERNANCE", icon: "§", title: "Standards & legal drafts", description: "Thirteen editorial standards, transparent encryption boundaries, and draft legal documents marked pending operator confirmation where unverified.", href: "/trust", cta: "Visit Trust Centre" }
];

const LIFECYCLE_STEPS = [
  { num: "01", title: "Frame the question privately", body: "Open a private investigation in Studio to collect sources, records, and timelines without exposing work in progress." },
  { num: "02", title: "Gather evidence & citations", body: "Store source files encrypted at rest and build a reusable bibliography manually or via BibTeX import." },
  { num: "03", title: "Pick a structured template", body: "Select any editorial or research template to open a draft editor pre-populated with appropriate fields and headings." },
  { num: "04", title: "Draft with inline guidance", body: "Write in a 68ch canvas with formatting, tables, images, autosave, offline recovery, and links to format workflows." },
  { num: "05", title: "Attach public references deliberately", body: "Choose only disclosable labels, notes, and URLs to expose alongside the published document." },
  { num: "06", title: "Preview & audit", body: "Inspect rendered layout, metadata, and hierarchy before submitting or releasing to readers." },
  { num: "07", title: "Review or publish", body: "Publication-backed drafts route through the Editorial Desk queue; independent drafts publish directly." },
  { num: "08", title: "Maintain the record", body: "Issue dated corrections or retractions while preserving prior snapshots in revision history." }
];

const AUDIENCES = [
  { code: "01", title: "Independent researchers", body: "Keep working notes, datasets, and references organized alongside drafts ready for structured publication." },
  { code: "02", title: "Investigative journalists", body: "Separate confidential source handling from reviewable manuscripts and publish with visible right-of-reply and corrections." },
  { code: "03", title: "Editorial teams", body: "Operate independent publications with mastheads, role assignments, submission queues, and RSS distribution." },
  { code: "04", title: "Critical readers", body: "Examine claims alongside cited references, stated limitations, version history, and transparent editorial standards." }
];

export default function OverviewPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="PLATFORM OVERVIEW"
        title={<>A connected environment for <em>research and publication.</em></>}
        lead="THANATOS brings private inquiry, editorial review, structured publishing, and public discovery into one system while keeping the boundary between confidential work and the public record explicit."
        actions={
          <>
            <Link href="/signin?create=1" className="tn-btn tn-btn-primary">Start your THANATOS ↗</Link>
            <Link href="/docs/getting-started" className="tn-btn">Getting started guide</Link>
          </>
        }
      />

      <SectionBlock
        eyebrow="THE PROBLEM"
        title={<>Context gets lost when work is <em>scattered.</em></>}
        lead="Most publishing systems treat a document as a blank box disconnected from the research, sources, caveats, and editorial decisions that produced it."
      >
        <div className="tn-prose-columns">
          <p>Investigators and researchers frequently gather records in one app, store bibliographies in another, draft prose in a third, and paste finished text into a publishing tool with no structural link to provenance. When corrections are required, the history of how a claim evolved has already disappeared.</p>
          <p>THANATOS separates private work from public publishing deliberately—keeping raw sources, unverified leads, and private notes strictly protected while enabling authors to carry verified structure, citations, and explicit limitations directly into the public record.</p>
        </div>
      </SectionBlock>

      <SectionBlock eyebrow="CORE CAPABILITIES" title="Six connected domains." tone="subtle">
        <FeatureGrid columns={3}>
          {CAPABILITIES.map((item) => (
            <CapabilityCard key={item.title} {...item} />
          ))}
        </FeatureGrid>
      </SectionBlock>

      <SectionBlock eyebrow="END-TO-END PROCESS" title="Eight steps from question to public record.">
        <ProcessSteps steps={LIFECYCLE_STEPS} />
      </SectionBlock>

      <SectionBlock eyebrow="BOUNDARIES & AUDIENCES" title="Who uses THANATOS." tone="subtle">
        <AudienceList items={AUDIENCES} />
        <div className="tn-callout" style={{ marginTop: "2rem" }}>
          <strong>Development status &amp; honest scope</strong>
          <p>THANATOS is actively developed software. Private investigations, typed templates, editorial review queues, public discovery, direct messaging, and draft legal policies are implemented and documented accurately. Formal operator entity details, external peer-review certifications, and public SDKs are not yet published.</p>
        </div>
      </SectionBlock>

      <section className="closing-cta">
        <div>
          <span className="tn-eyebrow">NEXT STEP</span>
          <h2>Explore the handbook.<br /><em>Start with one question.</em></h2>
        </div>
        <Link className="tn-btn tn-btn-primary" href="/docs">Read documentation ↗</Link>
      </section>
    </main>
  );
}
