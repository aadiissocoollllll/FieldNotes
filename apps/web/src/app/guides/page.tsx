import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Guides", description: "Practical guides for THANATOS workflows." };

const guides = [
  ["Write an article", "/documentation/editor"],
  ["Create a research workspace", "/documentation/workspaces"],
  ["Manage a draft", "/documentation/documents"],
  ["Publish and revise", "/documentation/publishing"],
  ["Add references", "/documentation/references"],
  ["Manage a profile", "/documentation/identity"],
  ["Control privacy", "/documentation/privacy"],
  ["Export your work", "/documentation/exports"]
];

export default function GuidesPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PRACTICAL GUIDES</span><h1>Learn the work,<br /><em>one step at a time.</em></h1></div></header>
      <section className="public-feed"><div className="documentation-link-grid">{guides.map(([title, href]) => <Link href={href} key={href}><b>{title}</b><span aria-hidden="true">↗</span></Link>)}</div></section>
    </main>
  );
}
