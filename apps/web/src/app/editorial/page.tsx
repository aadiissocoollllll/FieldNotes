import type { Metadata } from "next";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";

export const metadata: Metadata = { title: "Editorial", description: "Public editorial reporting and analysis." };

export default function EditorialPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> EDITORIAL</span><h1>Reporting and ideas <em>with context.</em></h1><p>Explore public investigations, analysis, interviews and commentary. Independent publication standards remain the responsibility of each publication.</p></div></header>
      <section className="public-feed"><div className="feed-heading"><div><span className="eyebrow">PUBLIC EDITORIAL WORK</span><h2>Latest reporting</h2></div><Link href="/discover">Browse all filters <b>↗</b></Link></div><ArticleList /></section>
    </main>
  );
}
