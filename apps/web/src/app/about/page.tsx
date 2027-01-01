import type { Metadata } from "next";
import Link from "next/link";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "About THANATOS",
  description: "What THANATOS is building, what guides the work, and what the platform does not claim."
};

export default function AboutPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="ABOUT THANATOS"
        title={<>A platform built around <em>the work of understanding.</em></>}
        lead="THANATOS brings private research, structured drafting, editorial review, and public publishing into one coherent environment—guided by the conviction that published knowledge is only as reliable as the process behind it."
      />

      <SectionBlock eyebrow="WHAT WE ARE BUILDING" title="One workflow, clear boundaries.">
        <div className="tn-prose-columns">
          <p>Too much serious writing is assembled inside fragmented tools that strip away provenance between research and publication. THANATOS organizes confidential investigation records, structured bibliographies, typed editorial and research drafts, and versioned public records inside a single, intentionally disciplined interface.</p>
          <p>Private workspaces remain isolated behind server-side membership checks. Editorial review shares only the submitted manuscript. Public pages present attribution, citations, limitations, and corrections clearly without clutter, ads, or algorithmic manipulation.</p>
        </div>
      </SectionBlock>

      <SectionBlock eyebrow="WHAT GUIDES THE WORK" title="Three disciplines." tone="subtle">
        <FeatureGrid columns={3}>
          <CapabilityCard index="01" title="For researchers" description="Private workspaces support sources, notes, timelines, reusable bibliographies, and structured formats for empirical and analytical work." href="/research" cta="Explore research" />
          <CapabilityCard index="02" title="For writers and editors" description="Canonical templates, live previews, and publication review queues connect drafting directly to masthead accountability." href="/editorial" cta="Explore editorial" />
          <CapabilityCard index="03" title="For readers" description="A calm public record exposing methodology, stated limits, revision history, and transparent correction notices." href="/discover" cta="Browse record" />
        </FeatureGrid>
      </SectionBlock>

      <SectionBlock eyebrow="HONEST BOUNDARIES" title="What THANATOS does not claim.">
        <div className="tn-prose-stack">
          <p>THANATOS does not replace universities, peer-reviewed journals, independent newsrooms, or legal counsel. It provides software workflows and documentation; human authors and publications remain accountable for every claim they publish.</p>
          <p>We do not claim anonymity guarantees, third-party security certifications, or finalized legal status for draft governance documents. Optional device-side encryption limitations and pending operator confirmations are stated plainly in the Trust Centre and legal corpus.</p>
        </div>
      </SectionBlock>

      <section className="closing-cta">
        <div>
          <span className="tn-eyebrow">CLOSING</span>
          <h2>Research the question.<br /><em>Preserve the record.</em></h2>
        </div>
        <Link className="tn-btn tn-btn-primary" href="/mission">Read our mission ↗</Link>
      </section>
    </main>
  );
}
