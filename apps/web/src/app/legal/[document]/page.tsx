import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { informationPages } from "@/config/information-pages";

export function generateStaticParams() {
  return Object.keys(informationPages)
    .filter((path) => path.startsWith("/legal/"))
    .map((path) => ({ document: path.split("/").pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<{ document: string }> }): Promise<Metadata> {
  const { document } = await params;
  const page = informationPages[`/legal/${document}`];
  return page ? { title: page.title, description: page.lede, robots: { index: false, follow: true } } : {};
}

export async function LegalDocumentPage({ params }: { params: Promise<{ document: string }> }) {
  const { document } = await params;
  const page = informationPages[`/legal/${document}`];
  if (!page) notFound();
  return (
    <main className="documentation-article">
      <nav className="information-breadcrumb" aria-label="Breadcrumb"><Link href="/legal">Legal centre</Link><span>/</span><span>{page.title}</span></nav>
      <aside className="documentation-article-toc" aria-label="Table of contents"><h2>Contents</h2>{page.sections.map((item, index) => <a key={item.title} href={`#section-${index + 1}`}>{item.title}</a>)}</aside>
      <article>
        <header className="information-header">
          <span className="eyebrow"><span className="eyebrow-line" /> LEGAL / DRAFT</span>
          <h1>{page.title}</h1>
          <p>{page.lede}</p>
          <dl className="information-meta"><div><dt>Document status</dt><dd>Draft — not effective</dd></div><div><dt>Version</dt><dd>0.1</dd></div><div><dt>Last updated</dt><dd>2026-12-30</dd></div></dl>
        </header>
        <div className="information-content">{page.sections.map((item, index) => <section id={`section-${index + 1}`} className="information-section" key={item.title}><span className="information-index">{String(index + 1).padStart(2, "0")}</span><div><h2>{item.title}</h2><p>{item.body}</p></div></section>)}</div>
      </article>
    </main>
  );
}

export default LegalDocumentPage;
