import type { Metadata } from "next";
export const metadata: Metadata = { title: "Source and Citation Guidelines", description: "Responsible source attribution and public citation practice." };
export default function SourceCitationPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">SOURCE GOVERNANCE</span><h1>Source and citation guidelines</h1><p>Public references should make the evidence understandable without exposing protected private research.</p></header><div className="information-content">{[
    ["Identify sources", "Name the source, publisher or author and explain the source's relevance."],
    ["Separate fact and interpretation", "Citations support claims; they do not remove the author's responsibility to explain limits."],
    ["Protect confidentiality", "Do not publish identifying details or private notes without lawful and editorially appropriate authorization."],
    ["Maintain citations", "Add correct bibliographic details and correct broken or misleading references when discovered."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
