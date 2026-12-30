import type { Metadata } from "next";

export const metadata: Metadata = { title: "Approach", description: "The principles guiding THANATOS product and editorial architecture." };

export default function ApproachPage() {
  const principles = [
    ["Evidence before assertion", "Claims should be attributable and uncertainty should remain visible."],
    ["Context before simplification", "Published work should preserve the limits and evidence behind it."],
    ["Clarity before decoration", "Interface and editorial design should serve understanding."],
    ["Human accountability", "People remain responsible for content, decisions and consequences."],
    ["Private by default", "Private investigation work does not become public accidentally."],
    ["Respect for authorship", "Authors retain ownership and control of public publishing choices."],
    ["Transparent revision", "Material corrections and retractions should remain visible."],
    ["Intellectual humility", "Limitations and unresolved questions should be stated plainly."],
    ["Accessibility", "Core workflows should work across devices, input methods and assistive technologies."],
    ["Continuous improvement", "Capabilities should be documented and evolved without invented guarantees."]
  ];
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> OUR APPROACH</span><h1>Useful tools.<br /><em>Clear boundaries.</em></h1></div></header>
      <section className="public-feed"><div className="principle-grid">{principles.map(([title, body], index) => <article key={title}><span className="principle-number">{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
    </main>
  );
}
