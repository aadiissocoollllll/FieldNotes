import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Features", description: "Current and planned THANATOS platform capabilities." };

export default function FeaturesPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PLATFORM / AVAILABLE WORKFLOWS</span><h1>Tools for careful <em>research and publishing.</em></h1><p>Feature claims below distinguish implemented workflows from work that remains in development.</p></div></header>
      <section className="public-feed">
        <div className="principle-grid">
          <article><span className="principle-number">01</span><h3>Private investigations</h3><p><b>Available:</b> members-only investigations, sources, notes, timeline entries and source files.</p><Link href="/investigations">Open investigations <b>↗</b></Link></article>
          <article><span className="principle-number">02</span><h3>Writing and editorial review</h3><p><b>Partially implemented:</b> rich-text drafts, article metadata, submissions and publication review routes.</p><Link href="/documentation/editor">Read editor documentation <b>↗</b></Link></article>
          <article><span className="principle-number">03</span><h3>Public discovery</h3><p><b>Available:</b> public articles, publications, topics, authors and search when public records exist.</p><Link href="/discover">Explore <b>↗</b></Link></article>
          <article><span className="principle-number">04</span><h3>Reader actions</h3><p><b>Partially implemented:</b> follows, likes, bookmarks and comments use server-backed models and require end-to-end verification.</p><Link href="/reader/bookmarks">Saved articles <b>↗</b></Link></article>
          <article><span className="principle-number">05</span><h3>Messaging</h3><p><b>Not implemented:</b> durable conversations and direct messaging are not currently available.</p></article>
          <article><span className="principle-number">06</span><h3>Public API and SDK</h3><p><b>Not implemented:</b> the API is application-facing; no public SDK or webhook contract is published.</p><Link href="/developers">Developer overview <b>↗</b></Link></article>
        </div>
      </section>
    </main>
  );
}
