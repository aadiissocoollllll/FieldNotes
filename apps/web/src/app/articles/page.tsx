import type { Metadata } from "next";
import { ArticleList } from "@/components/article-list";

export const metadata: Metadata = { title: "Articles", description: "Published editorial and general articles." };
export default function ArticlesPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> ARTICLES</span><h1>Original work for <em>considered reading.</em></h1><p>Browse published articles and reporting from independent authors and publications.</p></div></header>
      <section className="public-feed"><div className="feed-heading"><div><span className="eyebrow">PUBLIC RECORD</span><h2>Latest articles</h2></div></div><ArticleList /></section>
    </main>
  );
}
