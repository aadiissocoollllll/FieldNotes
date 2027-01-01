import type { Metadata } from "next";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Editorial",
  description: "Public editorial reporting, investigations, essays, analysis, interviews, explainers, opinion, and reviews."
};

const FORMS = [
  { index: "01", title: "Article", description: "Clear, reported prose built around verifiable records, attributed voices, and transparent background." },
  { index: "02", title: "Investigation", description: "Sustained inquiry documenting primary evidence, methodology, right-of-reply outreach, and open questions." },
  { index: "03", title: "Essay", description: "Extended reasoning organized around a stated thesis, supporting evidence, counterpoint, and conclusion." },
  { index: "04", title: "Analysis", description: "Structured interpretation separating documented events from analytical judgment and competing readings." },
  { index: "05", title: "Interview", description: "Edited conversation with context notes, participant framing, and explicit disclosures of editorial edits." },
  { index: "06", title: "Explainer", description: "Plain-language technical or policy primer defining mechanisms, settled evidence, and common misconceptions." },
  { index: "07", title: "Opinion & Review", description: "Clearly labeled commentary and critical appraisals grounded in stated criteria and conflict disclosure." }
];

const RESPONSIBILITIES = [
  { num: "01", title: "Verify before publishing", body: "Confirm facts, dates, figures, and quotations against primary sources wherever feasible." },
  { num: "02", title: "Label form accurately", body: "Distinguish straight reporting, analysis, opinion, and advocacy clearly for readers." },
  { num: "03", title: "Protect confidential sources", body: "Keep raw records and restricted identifiers inside private investigations rather than public metadata." },
  { num: "04", title: "Disclose relevant interests", body: "Note material financial, professional, or personal affiliations alongside published work." },
  { num: "05", title: "Seek fair response", body: "Contact named parties when reporting adverse factual claims and represent substantive responses fairly." },
  { num: "06", title: "State uncertainty plainly", body: "Acknowledge gaps, pending records, and limits on what could be independently confirmed." },
  { num: "07", title: "Correct visibly", body: "Issue timestamped correction or retraction notices rather than silently overwriting published errors." }
];

export default function EditorialPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="EDITORIAL"
        title={<>Reporting and ideas <em>with context.</em></>}
        lead="Explore public articles, investigations, analysis, essays, interviews, explainers, and commentary. Independent publications remain accountable for their own editorial verification and standards."
        actions={
          <>
            <Link href="/discover" className="tn-btn tn-btn-primary">Browse all filters ↗</Link>
            <Link href="/standards/editorial" className="tn-btn">13 editorial standards</Link>
          </>
        }
      />

      <SectionBlock eyebrow="PUBLIC EDITORIAL WORK" title="Latest reporting.">
        <ArticleList />
      </SectionBlock>

      <SectionBlock eyebrow="SEVEN EDITORIAL FORMS" title="Structured to fit the work." tone="subtle">
        <FeatureGrid columns={3}>
          {FORMS.map((f) => (
            <CapabilityCard key={f.index} index={f.index} title={f.title} description={f.description} />
          ))}
        </FeatureGrid>
      </SectionBlock>

      <SectionBlock eyebrow="EDITORIAL RESPONSIBILITY" title="Seven obligations of the desk.">
        <ol className="tn-process-list">
          {RESPONSIBILITIES.map((item) => (
            <li className="tn-process-item" key={item.num}>
              <span className="tn-process-num">{item.num}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="tn-callout" style={{ marginTop: "2rem" }}>
          <strong>Editorial independence &amp; accountability</strong>
          <p>Each independent publication governs its own assignments, review queue, and correction policy. Platform hosting does not imply centralized editorial approval or endorsement of published claims.</p>
        </div>
      </SectionBlock>

      <section className="closing-cta">
        <div>
          <span className="tn-eyebrow">STANDARDS</span>
          <h2>Review the thirteen<br /><em>editorial standards.</em></h2>
        </div>
        <Link className="tn-btn tn-btn-primary" href="/standards/editorial">Read editorial standards ↗</Link>
      </section>
    </main>
  );
}
