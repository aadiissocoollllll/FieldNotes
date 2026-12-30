import type { Metadata } from "next";
export const metadata: Metadata = { title: "Retractions Policy", description: "Retraction and public-record handling for THANATOS publications." };
export default function RetractionsPolicyPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">PUBLIC RECORD</span><h1>Retractions policy</h1><p>A retraction communicates that a published work should not be relied upon as presented.</p></header><div className="information-content">{[
    ["Authority", "The responsible publication defines who approves retractions and documents the reason."],
    ["Notice", "Identify the affected work, explain the basis for the retraction and clarify whether text remains available for historical context."],
    ["Preservation", "Do not silently remove a retracted public record. Keep an attributable and searchable public notice."],
    ["Research integrity", "Distinguish an author-requested retraction from an editorial or institutional finding."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
