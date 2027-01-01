import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { editorialSections } from "@/config/editorial-sections";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const discipline = editorialSections.find((section) => section.slug === slug);
  return discipline ? { title: discipline.title, description: discipline.description } : {};
}

export default async function DisciplinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const discipline = editorialSections.find((section) => section.slug === slug);
  if (!discipline) notFound();
  return (
    <div className="discipline-detail-page">
      <header className="discipline-detail-header">
        <Link href="/disciplines" className="eyebrow">← ALL DISCIPLINES</Link>
        <span className="eyebrow"><span className="eyebrow-line" /> THANATOS DISCIPLINE</span>
        <h1>{discipline.title}</h1>
        <p>{discipline.description}</p>
      </header>
      <section className="public-feed">
        <div className="feed-heading"><div><span className="eyebrow">PUBLIC RECORD</span><h2>Recent work</h2></div></div>
        <ArticleList section={discipline.value} />
      </section>
    </div>
  );
}
