import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Editorial Studio", description: "Draft, review and manage publication work." };

export default function EditorialStudioPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> EDITORIAL WORKFLOW</span><h1>Give good work <em>the attention it deserves.</em></h1><p>The editorial studio separates drafting, submission, review, revision and publication so each state is visible and authorized.</p></div></header>
      <section className="public-feed"><h2 className="sr-only">Editorial studio stages</h2><div className="principle-grid">
        <article><span className="principle-number">01</span><h3>Draft</h3><p>Write privately and preserve a real revision history.</p><Link href="/studio">Open studio <b>↗</b></Link></article>
        <article><span className="principle-number">02</span><h3>Submit and review</h3><p>Authorized publication editors see submissions and can request revision or approve work.</p><Link href="/editorial/submissions">Editorial desk <b>↗</b></Link></article>
        <article><span className="principle-number">03</span><h3>Publish and correct</h3><p>Publish approved work and preserve corrections or retractions in the public record.</p><Link href="/corrections-policy">Corrections policy <b>↗</b></Link></article>
      </div></section>
    </main>
  );
}
