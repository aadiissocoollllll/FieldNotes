import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { informationPages } from "@/config/information-pages";
import { InformationSections } from "@/components/information-sections";

export function generateStaticParams() {
  return Object.keys(informationPages)
    .filter((path) => path.startsWith("/documentation/"))
    .map((path) => ({ article: path.split("/").pop()! }));
}

export async function generateMetadata({ params }: { params: Promise<{ article: string }> }): Promise<Metadata> {
  const { article } = await params;
  const page = informationPages[`/documentation/${article}`];
  return page ? { title: page.title, description: page.lede } : {};
}

export default async function DocumentationArticlePage({ params }: { params: Promise<{ article: string }> }) {
  const { article } = await params;
  const currentPath = `/documentation/${article}`;
  const page = informationPages[currentPath];
  if (!page) notFound();
  const articlePaths = Object.keys(informationPages).filter((path) =>
    path.startsWith("/documentation/") && path !== "/documentation"
  );
  const articleIndex = articlePaths.indexOf(currentPath);
  const previousPath = articleIndex > 0 ? articlePaths[articleIndex - 1] : undefined;
  const nextPath = articleIndex >= 0 ? articlePaths[articleIndex + 1] : undefined;
  const previous = previousPath ? informationPages[previousPath] : undefined;
  const next = nextPath ? informationPages[nextPath] : undefined;
  return (
    <main className="documentation-article">
      <nav className="information-breadcrumb" aria-label="Breadcrumb">
        <Link href="/documentation">Documentation</Link><span>/</span><span>{page.title}</span>
      </nav>
      <aside className="documentation-article-toc" aria-label="Table of contents">
        <h2>On this page</h2>
        {page.sections.map((section, index) => <a key={section.title} href={`#section-${index + 1}`}>{section.title}</a>)}
      </aside>
      <article>
        <header className="information-header">
          <span className="eyebrow"><span className="eyebrow-line" /> {page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.lede}</p>
          <dl className="information-meta">
            <div><dt>Document type</dt><dd>Product guide</dd></div>
            <div><dt>Applies to</dt><dd>Current application behavior</dd></div>
            <div><dt>Sections</dt><dd>{page.sections.length.toString().padStart(2, "0")}</dd></div>
          </dl>
        </header>
        <InformationSections sections={page.sections} />
        <nav className="information-next" aria-label="Documentation article navigation">
          <div>{previous && previousPath && <Link href={previousPath}><span>← Previous guide</span>{previous.title}</Link>}</div>
          <div>{next && nextPath && <Link href={nextPath}><span>Next guide →</span>{next.title}</Link>}</div>
        </nav>
      </article>
    </main>
  );
}
