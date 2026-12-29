import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Research", description: "Explore THANATOS research work." };
export default function ResearchPage() {
  const items = [
    ["Research papers", "/research-papers"],
    ["Research notes", "/research-notes"],
    ["White papers", "/white-papers"],
    ["Technical reports", "/reports"],
    ["Research briefs", "/briefs"],
    ["Policy briefs", "/policy-briefs"],
    ["Working papers", "/working-papers"],
    ["Case studies", "/case-studies"],
    ["Datasets", "/datasets"]
  ];
  return (
    <div className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow">RESEARCH</span><h1>Evidence,<br /><em>in the open.</em></h1><p>Explore formal research documents, working notes and technical publications.</p></div></header>
      <section className="public-feed"><div className="publications-grid">{items.map(([label, href]) => <Link className="public-publication-card" href={href} key={href}><span className="eyebrow">RESEARCH DIRECTORY</span><h3>{label}</h3><span className="publication-visit">Browse <b>↗</b></span></Link>)}</div></section>
    </div>
  );
}
