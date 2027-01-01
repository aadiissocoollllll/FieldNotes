import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Research Workspaces", description: "Private investigations, sources, notes and timeline records." };

export default function ResearchWorkspacesPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE RESEARCH</span><h1>A workspace for <em>the work before publication.</em></h1><p>Investigations keep sources, notes, timelines and documents together under authorization-checked access.</p></div></header>
      <section className="public-feed"><h2 className="sr-only">Research workspace capabilities</h2><div className="principle-grid">
        <article><span className="principle-number">01</span><h3>Investigations</h3><p>Organize a question, project status and private team membership.</p><Link href="/investigations">Open investigations <b>↗</b></Link></article>
        <article><span className="principle-number">02</span><h3>Sources and evidence</h3><p>Attach source records and private documents to the investigation that owns the material.</p><Link href="/studio/documents">Manage documents <b>↗</b></Link></article>
        <article><span className="principle-number">03</span><h3>Deliberate public sharing</h3><p>Select only appropriate references for a published article. Private workspace content does not become public automatically.</p><Link href="/documentation/privacy">Privacy boundaries <b>↗</b></Link></article>
      </div></section>
    </main>
  );
}
