import type { Metadata } from "next";
export const metadata: Metadata = { title: "Conflicts of Interest", description: "Disclosure and editorial independence guidance." };
export default function ConflictsPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">EDITORIAL GOVERNANCE</span><h1>Conflicts of interest</h1><p>Disclosure should cover interests that could reasonably affect interpretation or publication decisions.</p></header><div className="information-content">{[
    ["Financial interests", "Disclose relevant funding, employment, ownership or advisory relationships."],
    ["Professional relationships", "Identify relationships that could affect sourcing, attribution or editorial judgment."],
    ["Recusal", "The responsible publication should explain when independent review or recusal is appropriate."],
    ["Ongoing relevance", "Update disclosures when material relationships or funding change."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
