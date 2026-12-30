import type { Metadata } from "next";
import Link from "next/link";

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
      <section className="approach-workflow">
        <header><span className="eyebrow"><span className="eyebrow-line" /> FROM QUESTION TO PUBLIC RECORD</span><h2>Support the work.<br /><em>Keep the boundaries visible.</em></h2><p>The platform organizes a workflow; it does not certify the quality or status of a document. Each step should leave authors and editors in control of what is shared.</p></header>
        <div className="approach-steps">
          <article><b>01 / RESEARCH</b><h3>Record context before conclusions.</h3><p>Private investigations organize source records, working notes and timeline events for their authorized members. The source record is not automatically a public citation.</p></article>
          <article><b>02 / WRITE</b><h3>Develop a document with structure.</h3><p>Studio collections distinguish editorial and research document types. Drafts are private to their owners; choosing a document type does not imply peer review or publication.</p></article>
          <article><b>03 / REVIEW</b><h3>Use the publication's actual process.</h3><p>Where a publication workflow is supported, a submitted article can be reviewed by authorized publication members. This is a product workflow, not a claim of independent or external peer review.</p></article>
          <article><b>04 / PUBLISH</b><h3>Make the public boundary explicit.</h3><p>Only work that reaches a published state and passes public visibility rules appears in discovery. Authorship and selected reference metadata accompany public work when available.</p></article>
          <article><b>05 / REVISE</b><h3>Keep material changes legible.</h3><p>Article versions and correction records support a history of change. The publication remains responsible for deciding what counts as a correction, update or retraction.</p></article>
          <article><b>06 / DISCOVER</b><h3>Help readers follow evidence.</h3><p>Public collections, author pages and topics make published work easier to find. Search and metadata are only as complete as the public records authors and publications provide.</p></article>
        </div>
        <nav className="approach-links" aria-label="Related information"><Link href="/platform">Platform overview ↗</Link><Link href="/editorial-standards">Editorial standards ↗</Link><Link href="/research-integrity">Research integrity ↗</Link><Link href="/documentation">Documentation Centre ↗</Link></nav>
      </section>
    </main>
  );
}
