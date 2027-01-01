import type { Metadata } from "next";

export const metadata: Metadata = { title: "Engineering", description: "THANATOS architecture and engineering principles." };

export default function EngineeringPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> ENGINEERING</span><h1>Infrastructure for <em>considered knowledge.</em></h1><p>Clear system boundaries, server-side authorization and durable document persistence.</p></div></header>
      <section className="public-feed"><h2 className="sr-only">Architecture layers</h2><div className="principle-grid">
        <article><span className="principle-number">01</span><h3>Next.js application</h3><p>Public discovery, reading, account and studio experiences use the Next.js web application.</p></article>
        <article><span className="principle-number">02</span><h3>Express API</h3><p>The API owns validation, access checks, publication state and private-resource authorization.</p></article>
        <article><span className="principle-number">03</span><h3>PostgreSQL and Prisma</h3><p>Users, publications, articles, versions, investigations and social records use relational persistence.</p></article>
        <article><span className="principle-number">04</span><h3>Redis and BullMQ</h3><p>Queue-backed work and operational rate limits use Redis-compatible infrastructure.</p></article>
        <article><span className="principle-number">05</span><h3>Private storage</h3><p>Uploads use access-checked storage and encryption for selected private data.</p></article>
        <article><span className="principle-number">06</span><h3>Performance and accessibility</h3><p>The product uses server rendering, responsive layouts, semantic structure and measured loading states.</p></article>
      </div></section>
    </main>
  );
}
