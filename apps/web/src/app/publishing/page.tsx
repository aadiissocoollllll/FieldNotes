import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Publishing", description: "Create, review and publish work through THANATOS." };

export default function PublishingPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PUBLISHING</span><h1>Move work from <em>draft to public record.</em></h1><p>Write with a publication identity, save a private draft, preview exactly what readers will see, submit for editorial review or publish independent work when authorized.</p></div></header>
      <section className="public-feed"><h2 className="sr-only">Publishing stages</h2><div className="principle-grid">
        <article><span className="principle-number">01</span><h3>Create and format</h3><p>Create editorial or research documents, add structured metadata and use the real rich-text editor.</p><Link href="/studio">Open the studio <b>↗</b></Link></article>
        <article><span className="principle-number">02</span><h3>Preview before release</h3><p>Use the private article preview before submitting or publishing. Public status changes only after server confirmation.</p><Link href="/documentation/publishing">Publishing guide <b>↗</b></Link></article>
        <article><span className="principle-number">03</span><h3>Publish with accountability</h3><p>Independent articles can publish directly. Publication-associated work follows editor approval and public review state.</p><Link href="/publications">View publications <b>↗</b></Link></article>
      </div></section>
    </main>
  );
}
