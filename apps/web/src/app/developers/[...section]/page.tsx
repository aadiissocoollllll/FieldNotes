import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { informationPages } from "@/config/information-pages";

export async function generateMetadata({ params }: { params: Promise<{ section: string[] }> }): Promise<Metadata> {
  const { section } = await params;
  const page = informationPages[`/developers/${section.join("/")}`];
  return page ? { title: page.title, description: page.lede, robots: page.status ? { index: false, follow: true } : undefined } : {};
}

export function generateStaticParams() {
  return Object.keys(informationPages)
    .filter((path) => path.startsWith("/developers/"))
    .map((path) => ({ section: path.replace("/developers/", "").split("/") }));
}

export default async function DeveloperArticlePage({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  const path = `/developers/${section.join("/")}`;
  const page = informationPages[path];
  if (!page) notFound();
  return (
    <main className="documentation-article">
      <nav className="information-breadcrumb" aria-label="Breadcrumb"><Link href="/developers">Developers</Link><span>/</span><span>{page.title}</span></nav>
      <aside className="documentation-article-toc" aria-label="Table of contents"><h2>On this page</h2>{page.sections.map((item, index) => <a key={item.title} href={`#section-${index + 1}`}>{item.title}</a>)}</aside>
      <article>
        <header className="information-header"><span className="eyebrow"><span className="eyebrow-line" /> {page.eyebrow}</span><h1>{page.title}</h1><p>{page.lede}</p>{page.status && <span className="information-status information-status-coming-soon">{page.status === "draft" ? "Draft" : "Not available yet"}</span>}</header>
        <div className="information-content">{page.sections.map((item, index) => <section id={`section-${index + 1}`} className="information-section" key={item.title}><span className="information-index">{String(index + 1).padStart(2, "0")}</span><div><h2>{item.title}</h2><p>{item.body}</p></div></section>)}</div>
      </article>
    </main>
  );
}
