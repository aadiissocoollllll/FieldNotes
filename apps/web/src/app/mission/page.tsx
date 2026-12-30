import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Mission", description: "THANATOS mission for research and responsible publication." };

export default function MissionPage() {
  return (
    <main className="public-page">
      <section className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> OUR MISSION</span><h1>Make knowledge easier to <em>develop, examine and share.</em></h1><p>THANATOS is being built for work that deserves more than a blank page on one side and a disconnected public record on the other: research, editorial inquiry and careful publication.</p></div></section>
      <section className="mission-principles public-feed">
        <div className="mission-introduction"><span className="eyebrow"><span className="eyebrow-line" /> WHY THIS PLATFORM EXISTS</span><h2>Knowledge is made in the work <em>before publication.</em></h2><p>Questions are refined, sources compared, methods recorded and uncertainty considered long before a reader sees a finished document. Those steps are often scattered across tools that do not preserve their context. THANATOS aims to give that work a considered home while preserving a clear distinction between what is private and what is published.</p></div>
        <div className="principle-grid">
          <article><span className="principle-number">01 / CONTEXT</span><h3>Keep inquiry connected.</h3><p>Research notes, source records, drafts and published work should be easier to relate to one another. A connected workflow can help authors revisit how a claim developed without implying that every private record belongs in the public document.</p></article>
          <article><span className="principle-number">02 / BOUNDARIES</span><h3>Protect the space to think.</h3><p>Private research and public knowledge serve different purposes. Sharing should be deliberate, permissions should be enforced by the service, and a draft should not become public merely because it exists in a publishing platform.</p></article>
          <article><span className="principle-number">03 / RESPONSIBILITY</span><h3>Make publication accountable.</h3><p>Readers benefit when attribution, references, limitations and material corrections are treated as part of the record. Tools can support those practices; people and publications remain responsible for the claims they publish.</p></article>
          <article><span className="principle-number">04 / HUMILITY</span><h3>State what is not known.</h3><p>THANATOS should describe its features and safeguards accurately. It does not promise anonymity, end-to-end encryption, independent peer review or institutional endorsement unless those capabilities are actually established.</p></article>
        </div>
      </section>
      <section className="manifesto"><blockquote>“The work behind a publication<br />should remain <em>connected to the record.</em>”</blockquote><div className="manifesto-bottom"><Link href="/overview">Platform overview ↗</Link><Link href="/approach">Our approach ↗</Link><Link href="/documentation">How the platform works ↗</Link></div></section>
    </main>
  );
}
