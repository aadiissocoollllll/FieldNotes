import type { Metadata } from "next";

export const metadata: Metadata = { title: "Research Integrity", description: "Responsible research publication and methodological transparency." };

export default function ResearchIntegrityPage() {
  const sections = [
    ["Originality", "Identify original work, credit prior research and avoid fabricated data or citations."],
    ["Methods", "Describe material methods, assumptions and limitations sufficiently for readers to assess the work."],
    ["Data integrity", "Do not fabricate, falsify or manipulate research data. Record known collection and processing limitations."],
    ["Reproducibility", "Provide the information readers need to understand or reproduce the work, subject to lawful privacy and safety constraints."],
    ["Conflicts of interest", "Disclose relevant funding, employment, ownership and other interests."],
    ["Corrections", "Correct material errors transparently and record retractions or updates where applicable."]
  ];
  return <main className="information-page"><header className="information-header"><span className="eyebrow">RESEARCH GOVERNANCE</span><h1>Research integrity</h1><p>These requirements guide authors and publications. They do not replace institutional ethics review or documented peer review.</p></header><div className="information-content">{sections.map(([title, body], index) => <section className="information-section" id={`section-${index + 1}`} key={title}><span className="information-index">{String(index + 1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
