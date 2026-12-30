import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Platform overview",
  description: "How THANATOS connects private research, editorial writing and public publication."
};

export default function OverviewPage() {
  return (
    <main className="public-page">
      <section className="public-page-hero">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> PLATFORM / 002</span>
          <h1>A connected environment for <em>research and publication.</em></h1>
          <p>THANATOS brings private research work, editorial review and public discovery into one product while keeping them deliberately separate.</p>
        </div>
      </section>
      <section className="public-feed">
        <div className="principle-grid">
          <article><span className="principle-number">01</span><h3>Private research workspace</h3><p>Investigations, sources, notes and timeline events remain private to authorized members.</p><Link href="/investigations">Explore workspaces <b>↗</b></Link></article>
          <article><span className="principle-number">02</span><h3>Editorial environment</h3><p>Authors draft articles and submit them to publication owners and editors through explicit review states.</p><Link href="/editorial-workflow">See the workflow <b>↗</b></Link></article>
          <article><span className="principle-number">03</span><h3>Public discovery</h3><p>Published work appears in a public record. Private workspace material does not become public automatically.</p><Link href="/discover">Explore the record <b>↗</b></Link></article>
        </div>
      </section>
      <section className="closing-cta"><div><span className="eyebrow"><span className="eyebrow-line" /> START WITH THE WORK</span><h2>Keep the boundaries.<br /><em>Strengthen the record.</em></h2></div><Link className="button button-dark" href="/signin?create=1">Open your workspace <span>↗</span></Link></section>
    </main>
  );
}
