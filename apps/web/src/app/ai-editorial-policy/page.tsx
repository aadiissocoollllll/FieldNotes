import type { Metadata } from "next";
export const metadata: Metadata = { title: "AI Editorial Policy", description: "Human responsibility and disclosure for AI-assisted editorial work." };
export default function AIEditorialPolicyPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">AI GOVERNANCE</span><h1>AI editorial policy</h1><p>AI may assist work, but responsible authors and editors retain final accountability.</p></header><div className="information-content">{[
    ["Human responsibility", "People remain responsible for facts, sources, quotations and publication decisions."],
    ["Disclosure", "Follow the relevant publication policy for AI-assisted writing and research disclosure."],
    ["Citation integrity", "Verify every reference and never present generated or fabricated sources as real."],
    ["No detection claim", "THANATOS does not claim reliable detection of AI-generated text."],
    ["Automated features", "Recommendations or moderation should remain transparent and reviewable."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
