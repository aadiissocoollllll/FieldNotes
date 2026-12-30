import type { Metadata } from "next";

export const metadata: Metadata = { title: "Editorial Standards", description: "THANATOS platform context and publication editorial responsibility." };

export default function EditorialStandardsPage() {
  const sections = [
    ["Accuracy and verification", "Claims should be checked against reliable sources. Uncertainty should be visible; unverified assertions should not be presented as settled."],
    ["Attribution and originality", "Credit sources and distinguish reporting, analysis and opinion. Do not present copied or generated material as original."],
    ["Conflicts and independence", "Relevant financial, professional and institutional interests should be disclosed according to publication policy."],
    ["Corrections and retractions", "Material corrections should explain what changed and why. Retractions should remain visible in the public record."],
    ["Sensitive material", "Publications must assess consent, privacy, safety and public interest before exposing identifiable or harmful material."],
    ["Images and AI-assisted work", "Images, data and AI-assisted outputs require human verification and responsible disclosure where publication policy requires it."]
  ];
  return <main className="information-page"><header className="information-header"><span className="eyebrow">EDITORIAL GOVERNANCE</span><h1>Editorial standards</h1><p>THANATOS provides editorial workflow tools. It does not declare every hosted publication fact-checked or peer-reviewed.</p></header><div className="information-content">{sections.map(([title, body], index) => <section className="information-section" id={`section-${index + 1}`} key={title}><span className="information-index">{String(index + 1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
