import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ReadingProgress } from "@/components/reading-progress";
import { ArticleComments } from "@/components/article-comments";
import { publicArticleBody, publicMediaUrl } from "@/lib/media";
import { serverApiBase } from "@/lib/server-config";

type PublicContent = {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  coverImageId: string | null;
  contentType: string;
  typeMetadata: Record<string, unknown>;
  publishedAt: string;
  updatedAt: string;
  author: { name: string; username: string; avatarUrl: string | null };
  publication: { name: string; slug: string; description: string } | null;
  contributors: { name: string; username: string; role: string }[];
  references: { publicLabel: string; publicNote: string; publicUrl: string }[];
  topics: { name: string; slug: string }[];
};

const getContent = cache(async (slug: string): Promise<PublicContent> => {
  const response = await fetch(`${serverApiBase}/public/content/${encodeURIComponent(slug)}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Public content request failed (${response.status})`);
  const result = await response.json() as { article: PublicContent };
  return result.article;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const content = await getContent((await params).slug);
  return { title: content.title, description: content.excerpt || content.subtitle };
}

export async function DirectContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const content = await getContent((await params).slug);
  const metadataEntries = Object.entries(content.typeMetadata).filter(([, value]) => value !== null && value !== "");
  const paragraphs = content.body.split(/\n{2,}/).filter((paragraph) => paragraph.trim());
  const structuredBody = /<[a-z][^>]*>/i.test(content.body);
  return (
    <article className="public-article">
      <ReadingProgress />
      <div className="article-breadcrumb"><Link href="/discover">DISCOVER</Link><span>/</span><span>{content.contentType.replaceAll("_", " ")}</span>{content.publication && <><span>/</span><Link href={`/publications/${content.publication.slug}`}>{content.publication.name}</Link></>}</div>
      <header className="public-article-header">
        <span className="eyebrow"><span className="eyebrow-line" /> {content.contentType.replaceAll("_", " ")}</span>
        <h1>{content.title}</h1>
        {content.subtitle && <p className="article-dek">{content.subtitle}</p>}
        {content.excerpt && <p className="article-excerpt">{content.excerpt}</p>}
        <div className="article-author-line"><Link className="avatar" href={`/authors/${content.author.username}`}>{content.author.name.slice(0, 1)}</Link><span><b>{content.author.name}</b><small>Published <time dateTime={content.publishedAt}>{new Date(content.publishedAt).toLocaleDateString()}</time></small></span></div>
        {content.contributors.length > 0 && <p>Contributors: {content.contributors.map((person) => person.name).join(", ")}</p>}
      </header>
      {content.coverImageId && <figure className="public-article-cover"><img src={publicMediaUrl(`/api/v1/media/${content.coverImageId}/content`)} alt="" fetchPriority="high" /></figure>}
      {metadataEntries.length > 0 && <section className="document-metadata"><h2>Document information</h2><dl>{metadataEntries.map(([key, value]) => <div key={key}><dt>{key.replaceAll("_", " ")}</dt><dd>{Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl></section>}
      <div className="public-article-layout"><div className="article-body">{structuredBody ? <div dangerouslySetInnerHTML={{ __html: publicArticleBody(content.body) }} /> : paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div><aside className="article-aside"><span className="eyebrow">REFERENCES</span>{content.references.length ? <ol>{content.references.map((reference, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><div>{reference.publicLabel || "Reference"}{reference.publicUrl && <a href={reference.publicUrl} target="_blank" rel="noreferrer">View reference ↗</a>}</div></li>)}</ol> : <p>No public references have been listed.</p>}</aside></div>
      {content.topics.length > 0 && <ul className="story-topics">{content.topics.map((topic) => <li key={topic.slug}><Link href={`/topics/${topic.slug}`}>{topic.name}</Link></li>)}</ul>}
      <ArticleComments articleId={content.id} />
    </article>
  );
}

export default DirectContentPage;
