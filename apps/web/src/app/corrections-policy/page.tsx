import type { Metadata } from "next";
export const metadata: Metadata = { title: "Corrections Policy", description: "How published corrections appear in the THANATOS record." };
export default function CorrectionsPolicyPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">PUBLIC RECORD</span><h1>Corrections policy</h1><p>Corrections should be specific, attributable and easy for readers to find.</p></header><div className="information-content">{[
    ["Report an error", "Provide the affected passage, requested change and evidence supporting the correction."],
    ["Editorial review", "The responsible publication evaluates significance and context before changing or labeling the record."],
    ["Transparent entry", "A dated correction should explain what changed, when and why."],
    ["Retain prior versions", "Material revised text should remain traceable through the publication's revision history."],
    ["Retraction", "Use a retraction notice when the underlying work should no longer be relied upon."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
