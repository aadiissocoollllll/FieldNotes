"use client";

import Link from "next/link";
import { useState } from "react";
import { articleHref, authorHref, publicationHref, topicHref } from "@/lib/links";
import { publicMediaUrl } from "@/lib/media";
import { estimateReadingMinutes } from "@/lib/reading-list";
import { ArticleEngagementActions, BookmarkButton } from "@/components/reader-actions";

export type FeedArticleItem = {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  slug: string;
  publishedAt: string;
  section: string;
  format: string;
  contentType: string;
  typeMetadata?: Record<string, unknown>;
  author: { name: string; username: string; avatarUrl: string | null };
  publication: { name: string; slug: string } | null;
  topics: { topic: { name: string; slug: string } }[];
  coverImageId: string | null;
  _count: { likes: number; reposts: number; comments?: number };
  recommendationReason?: string;
};

export function FeedCard({
  article,
  layout = "cards",
  liked = false,
  reposted = false
}: {
  article: FeedArticleItem;
  layout?: "cards" | "compact";
  liked?: boolean;
  reposted?: boolean;
}) {
  const [showWhy, setShowWhy] = useState(false);
  const href = articleHref(article);
  const typeLabel = article.contentType.replaceAll("_", " ");
  const dateLabel = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "";
  const abstract = typeof article.typeMetadata?.abstract === "string" ? article.typeMetadata.abstract : "";
  const summary = abstract || article.excerpt || article.subtitle;
  const readingMinutes = estimateReadingMinutes(`${article.title} ${article.subtitle} ${summary}`);

  if (layout === "compact") {
    return (
      <article className="feed-card-compact">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
            <span className="tn-badge">{typeLabel}</span>
            {article.publication && (
              <Link href={publicationHref(article.publication.slug)} style={{ fontSize: "0.75rem", color: "var(--fg-soft)" }}>
                {article.publication.name}
              </Link>
            )}
            <time dateTime={article.publishedAt} style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
              {dateLabel}
            </time>
            <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
              {readingMinutes} min
            </span>
          </div>
          <h3><Link href={href}>{article.title}</Link></h3>
          <div style={{ fontSize: "0.8rem", color: "var(--fg-muted)", display: "flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
            <Link href={authorHref(article.author.username)} style={{ color: "var(--fg)" }}>{article.author.name}</Link>
            {typeof article._count.comments === "number" && <span>{article._count.comments} comments</span>}
            <span>{article._count.likes} likes</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <BookmarkButton articleId={article.id} />
        </div>
      </article>
    );
  }

  return (
    <article className="feed-card">
      <Link href={href} className="feed-card-cover" aria-label={`Read ${article.title}`}>
        {article.coverImageId ? (
          <img src={publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`)} alt="" loading="lazy" />
        ) : (
          <div className="feed-card-typo-cover">
            <span>{article.publication?.name || "THANATOS"} · {typeLabel}</span>
            <strong>{article.title}</strong>
          </div>
        )}
      </Link>
      <div className="feed-card-body">
        <div className="feed-card-meta-top">
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <span className="tn-badge">{typeLabel}</span>
            {article.publication && (
              <Link href={publicationHref(article.publication.slug)} style={{ fontSize: "0.78rem", color: "var(--fg-soft)" }}>
                {article.publication.name}
              </Link>
            )}
          </div>
          <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
            {dateLabel} · {readingMinutes} min
          </span>
        </div>

        <h3 className="feed-card-title">
          <Link href={href}>{article.title}</Link>
        </h3>
        {summary && <p className="feed-card-excerpt">{summary}</p>}

        {article.topics.length > 0 && (
          <ul className="feed-card-topics" aria-label="Topics">
            {article.topics.slice(0, 4).map(({ topic }) => (
              <li key={topic.slug}>
                <Link href={topicHref(topic.slug)}>{topic.name}</Link>
              </li>
            ))}
          </ul>
        )}

        <div className="feed-card-byline">
          <Link className="avatar avatar-small" href={authorHref(article.author.username)} aria-label={`Profile of ${article.author.name}`}>
            {article.author.avatarUrl ? (
              <img className="avatar-image" src={publicMediaUrl(article.author.avatarUrl)} alt="" referrerPolicy="no-referrer" />
            ) : (
              article.author.name.slice(0, 1).toUpperCase()
            )}
          </Link>
          <Link href={authorHref(article.author.username)}>{article.author.name}</Link>
          {article.recommendationReason && (
            <button
              type="button"
              className="feed-why-btn"
              style={{ marginLeft: "auto" }}
              onClick={() => setShowWhy((v) => !v)}
              aria-expanded={showWhy}
            >
              Why am I seeing this?
            </button>
          )}
        </div>

        {showWhy && article.recommendationReason && (
          <p className="feed-why-note">{article.recommendationReason}</p>
        )}

        <div className="feed-card-engagement">
          <ArticleEngagementActions
            articleId={article.id}
            detailHref={href}
            likeCount={article._count.likes}
            repostCount={article._count.reposts}
            commentCount={article._count.comments}
            initiallyLiked={liked}
            initiallyReposted={reposted}
          />
          <BookmarkButton articleId={article.id} />
        </div>
      </div>
    </article>
  );
}
