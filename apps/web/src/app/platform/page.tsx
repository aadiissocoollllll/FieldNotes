import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Platform", description: "THANATOS private research, editorial and public publication environments." };

export default function PlatformPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PLATFORM OVERVIEW</span><h1>One environment for <em>the complete life of knowledge.</em></h1><p>Investigate, organize, write, review and publish while keeping private research separate from public work.</p></div></header>
      <section className="public-feed"><h2 className="sr-only">Platform environments</h2><div className="principle-grid">
        <article><span className="principle-number">01</span><h3>Private research</h3><p>Authorized investigations organize sources, notes, files and timelines.</p><Link href="/investigations">Open workspace <b>↗</b></Link></article>
        <article><span className="principle-number">02</span><h3>Editorial studio</h3><p>Drafts, submissions, review decisions and revision history connect authors to editors.</p><Link href="/documentation/publishing">Publishing guide <b>↗</b></Link></article>
        <article><span className="principle-number">03</span><h3>Public record</h3><p>Published articles and research are discoverable with author and publication context.</p><Link href="/discover">Explore <b>↗</b></Link></article>
      </div></section>
      <section className="manifesto"><blockquote>“Private by default.<br />Public <em>by deliberate choice.</em>”</blockquote><div className="manifesto-bottom"><span>INVESTIGATE</span><span>ORGANIZE</span><span>PUBLISH</span></div></section>
    </main>
  );
}
