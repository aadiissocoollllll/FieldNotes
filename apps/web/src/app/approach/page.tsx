import type { Metadata } from "next";
import Link from "next/link";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Mission",
  description: "Why THANATOS exists, what responsible publishing requires, and the platform's long-term ambition."
};

export default function MissionPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="MISSION"
        title={<>Make knowledge easier to <em>develop, examine, and share.</em></>}
        lead="THANATOS exists for work that requires more than a blank publishing box on one side and a disconnected archive on the other."
      />

      <SectionBlock eyebrow="WHY THIS MATTERS" title="Credibility begins before publication.">
        <div className="tn-prose-columns">
          <p>Questions are refined, sources corroborated, methods recorded, and uncertainty weighed long before a reader sees a headline or abstract. When those records are disconnected from publication, readers are left to judge conclusions on appearance alone.</p>
          <p>Preserving the relationship between inquiry, drafting, review, and public revision makes knowledge easier to audit, correct, and build upon across time.</p>
        </div>
      </SectionBlock>

      <SectionBlock eyebrow="WHAT IT REQUIRES" title="Four institutional commitments." tone="subtle">
        <FeatureGrid columns={2}>
          <CapabilityCard index="01 / CONTEXT" title="Keep inquiry connected" description="Relate source records, notes, drafts, and citations cleanly without assuming every private record belongs in public." />
          <CapabilityCard index="02 / BOUNDARIES" title="Protect the space to think" description="Enforce real server-side separation between private research and public discovery. Drafts never leak into public search." />
          <CapabilityCard index="03 / RESPONSIBILITY" title="Make publication accountable" description="Treat attribution, stated limitations, version history, and dated corrections as permanent parts of the public record." />
          <CapabilityCard index="04 / HUMILITY" title="State what is not known" description="Document actual encryption limits, draft legal status, and unimplemented features honestly without invented guarantees." />
        </FeatureGrid>
      </SectionBlock>

      <SectionBlock eyebrow="LONG-TERM AMBITION" title="Durable infrastructure for serious inquiry.">
        <div className="tn-prose-stack">
          <p>The long-term goal is a publishing environment equally suited to an independent investigator preserving a single dataset, a small editorial team running a specialized journal, and a reader examining primary evidence years after initial release.</p>
        </div>
        <div className="tn-editorial-hero-actions">
          <Link href="/approach" className="tn-btn tn-btn-primary">Our approach ↗</Link>
          <Link href="/standards/editorial" className="tn-btn">Editorial standards</Link>
          <Link href="/theory" className="tn-btn">Theory essays</Link>
        </div>
      </SectionBlock>
    </main>
  );
}
