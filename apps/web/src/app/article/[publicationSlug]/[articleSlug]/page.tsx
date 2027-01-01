import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ShareArticle } from "@/components/share-article";
import { ReadingProgress } from "@/components/reading-progress";
import { BookmarkButton, FollowButton } from "@/components/reader-actions";
import { ArticleComments } from "@/components/article-comments";
import {
  ArticleHistoryTracker,
  ArticleRelatedStrip,
  ArticleTableOfContents,
  CitationExportButton
} from "@/components/article-enhancements";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { editorialSections } from "@/config/editorial-sections";
import { articleHref, authorHref, publicationHref, sectionHref, topicHref, type LinkableArticle } from "@/lib/links";
import { publicArticleBody, publicMediaUrl } from "@/lib/media";
import { serverApiBase } from "@/lib/server-config";

type PublicArticle = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  publishedAt: string;
  updatedAt: string;
  coverImageId: string | null;
  section: string;
  contentType: string;
  typeMetadata: Record<string, unknown>;
  author: { name: string; username: string; avatarUrl: string | null };
  publication: { name: string; slug: string; description: string };
  references: { publicLabel: string; publicNote: string; publicUrl: string }[];
  bibliography: {
    citationKey: string;
    reference: { title: string; authors: string; year: number | null; publication: string; volume: string; issue: string; pages: string; publisher: string; doi: string; url: string };
  }[];
  topics: { topic: { name: string; slug: string } }[];
  corrections: { id: string; category: string; description: string; createdAt: string }[];
  prevArticle?: (LinkableArticle & { title: string }) | null;
  nextArticle?: (LinkableArticle & { title: string }) | null;
  relatedArticles?: (LinkableArticle & { id: string; title: string; publishedAt: string; author: { name: string }; publication: { name: string; slug: string } | null })[];
};

type RouteParams = { publicationSlug: string; articleSlug: string };

function getMetadataEntries(metadata: Record<string, unknown>): [string, string][] {
  return Object.entries(metadata).flatMap(([key, value]) => {
    const label = key.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ");
    if (typeof value === "string" && value.trim()) return [[label, value]];
    if (typeof value === "number" || typeof value === "boolean") return [[label, String(value)]];
    if (Array.isArray(value)) {
      const items = value.filter((item): item is string | number => typeof item === "string" || typeof item === "number");
      if (items.length) return [[label, items.join(", ")]];
    }
    return [];
  });
}

function citationUrl(reference: PublicArticle["bibliography"][number]["reference"]): string | null {
  const candidate = reference.url || (reference.doi ? `https://doi.org/${reference.doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")}` : "");
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

const getArticle = cache(async (publicationSlug: string, articleSlug: string): Promise<PublicArticle> => {
  const response = await fetch(`${serverApiBase}/public/articles/${encodeURIComponent(publicationSlug)}/${encodeURIComponent(articleSlug)}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Public article request failed (${response.status})`);
  const result = await response.json() as { article: PublicArticle };
  return result.article;
});

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { publicationSlug, articleSlug } = await params;
  const article = await getArticle(publicationSlug, articleSlug);
  return {
    title: article.title,
    description: article.excerpt || article.subtitle,
    authors: [{ name: article.author.name, url: authorHref(article.author.username) }],
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt || article.subtitle,
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      siteName: "THANATOS",
      images: article.coverImageId
        ? [{ url: publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`), alt: article.title }]
        : undefined
    }
  };
}

export default async function PublicArticlePage({ params }: { params: Promise<RouteParams> }) {
  const { publicationSlug, articleSlug } = await params;
  const article = await getArticle(publicationSlug, articleSlug);
  const section = editorialSections.find((item) => item.value === article.section);
  const sectionName = section?.title ?? "Reporting";
  const paragraphs = article.body.split(/\n{2,}/).filter((paragraph) => paragraph.trim());
  const structuredBody = /<[a-z][^>]*>/i.test(article.body);
  const metadataEntries = getMetadataEntries(article.typeMetadata);
  const wordCount = article.body.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 225));
  const canonicalHref = articleHref(article);

  return (
    <article className="public-article">
      <ReadingProgress />
      <ArticleHistoryTracker
        id={article.id}
        title={article.title}
        href={canonicalHref}
        authorName={article.author.name}
        publicationName={article.publication.name}
      />

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <Breadcrumbs items={[
          { label: "Discover", href: "/discover" },
          { label: sectionName, href: sectionHref(section?.slug ?? "news-reporting") },
          { label: article.publication.name, href: publicationHref(article.publication.slug) },
          { label: article.title }
        ]} />
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
          <BookmarkButton articleId={article.id} />
          <CitationExportButton
            title={article.title}
            authorName={article.author.name}
            publicationName={article.publication.name}
            publishedAt={article.publishedAt}
          />
          <ShareArticle />
        </div>
      </div>

      {article.corrections.length > 0 && (
        <aside className="correction-notice" role="note">
          <span>PUBLIC CORRECTION / UPDATE</span>
          {article.corrections.map((correction) => (
            <p key={correction.id}>
              <b>{correction.category.replaceAll("_", " ")}</b> — {correction.description}
              <small>{new Date(correction.createdAt).toLocaleDateString()}</small>
            </p>
          ))}
        </aside>
      )}

      {article.coverImageId && (
        <figure className="public-article-cover">
          <img src={publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`)} alt="" fetchPriority="high" />
          <figcaption>{article.publication.name}</figcaption>
        </figure>
      )}

      <header className="public-article-header">
        <span className="eyebrow">
          <span className="eyebrow-line" /> {article.contentType.replaceAll("_", " ")} / {article.publication.name.toUpperCase()}
        </span>
        <h1>{article.title}</h1>
        {article.subtitle && <p className="article-dek">{article.subtitle}</p>}
        {article.excerpt && <p className="article-excerpt">{article.excerpt}</p>}
        <div className="article-author-line">
          <Link className="avatar" href={authorHref(article.author.username)} aria-label={`View ${article.author.name}'s profile`}>
            {article.author.avatarUrl ? <img className="avatar-image" src={publicMediaUrl(article.author.avatarUrl)} alt="" referrerPolicy="no-referrer" /> : article.author.name.slice(0, 1)}
          </Link>
          <span>
            <b><Link href={authorHref(article.author.username)}>{article.author.name}</Link></b>
            <small>
              Published <time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</time>
              {article.updatedAt !== article.publishedAt && (
                <> · Updated <time dateTime={article.updatedAt}>{new Date(article.updatedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</time></>
              )}
              {" · "}{readingMinutes} min read
            </small>
          </span>
          <div style={{ marginLeft: "auto", display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <FollowButton kind="authors" value={article.author.username} label={article.author.name} />
            <FollowButton kind="publications" value={article.publication.slug} label={article.publication.name} />
          </div>
        </div>
        {article.topics.length > 0 && (
          <ul className="story-topics">
            {article.topics.map(({ topic }) => (
              <li key={topic.slug}><Link href={topicHref(topic.slug)}>{topic.name}</Link></li>
            ))}
          </ul>
        )}
      </header>

      {metadataEntries.length > 0 && (
        <section className="document-metadata">
          <h2>{article.contentType.replaceAll("_", " ")} details</h2>
          <dl>
            {metadataEntries.map(([key, value]) => (
              <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
      )}

      <div className="public-article-layout">
        <div className="article-body">
          {structuredBody ? (
            <div dangerouslySetInnerHTML={{ __html: publicArticleBody(article.body) }} />
          ) : paragraphs.length ? (
            paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p>{article.body}</p>
          )}
          <div className="article-endmark">TH<span>/</span>TS</div>
        </div>
        <aside className="article-aside">
          <ArticleTableOfContents />
          <span className="eyebrow">TRANSPARENCY MATTERS</span>
          <h2>What the story stands on.</h2>
          <p>These sources were explicitly selected for public reference by the author. Private source details remain private unless listed below.</p>
          {article.references.length > 0 ? (
            <ol>
              {article.references.map((reference, index) => (
                <li key={index}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    {reference.publicLabel || "Source reference"}
                    {reference.publicNote && <small>{reference.publicNote}</small>}
                    {reference.publicUrl && <a href={reference.publicUrl} target="_blank" rel="noreferrer">View source ↗</a>}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="no-references">No public references have been selected for this document.</div>
          )}
        </aside>
      </div>

      {article.bibliography.length > 0 && (
        <section className="article-bibliography">
          <span className="eyebrow">RESEARCH REFERENCES</span>
          <h2>Bibliography</h2>
          <ol>
            {article.bibliography.map(({ citationKey, reference }, index) => {
              const url = citationUrl(reference);
              return (
                <li key={`${reference.title}-${index}`}>
                  <span>
                    {reference.authors || "Author unknown"}{reference.year ? ` (${reference.year})` : ""}. {reference.title}. {reference.publication}{reference.volume ? `, ${reference.volume}` : ""}{reference.issue ? `(${reference.issue})` : ""}{reference.pages ? `, ${reference.pages}` : ""}{reference.publisher ? `. ${reference.publisher}` : ""}.{citationKey ? ` [${citationKey}]` : ""} {url && <a href={url} target="_blank" rel="noreferrer">Source ↗</a>}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <ArticleComments articleId={article.id} />

      <ArticleRelatedStrip
        prevArticle={article.prevArticle}
        nextArticle={article.nextArticle}
        relatedArticles={article.relatedArticles}
      />

      <footer className="article-footer">
        <span>END OF DOCUMENT</span>
        <Link href={publicationHref(article.publication.slug)}>More from {article.publication.name} ↗</Link>
      </footer>
    </article>
  );
}
