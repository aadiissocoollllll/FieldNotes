"use client";

import Link from "next/link";
import { useState } from "react";
import { articleHref, authorHref, publicationHref, topicHref } from "@/lib/links";
import { publicMediaUrl } from "@/lib/media";
import { ArticleEngagementActions, BookmarkButton } from "@/components/reader-actions";
import { formatContentTypeLabel } from "@/config/document-templates";

const RESEARCH_TYPES = new Set([
  "RESEARCH_PAPER", "RESEARCH_NOTE", "WORKING_PAPER", "WHITE_PAPER", "TECHNICAL_REPORT",
  "RESEARCH_BRIEF", "POLICY_BRIEF", "CASE_STUDY", "DATASET", "LITERATURE_REVIEW", "REVIEW_ARTICLE"
]);

function metadataText(metadata: Record<string, unknown> | undefined, key: string): string {
  const value = metadata?.[key];
  return typeof value === "string" ? value.trim() : "";
}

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
  readingTimeMinutes?: number;
  author: { name: string; username: string; avatarUrl: string | null };
  publication: { name: string; slug: string } | null;
  topics: { topic: { name: string; slug: string } }[];
  coverImageId: string | null;
  _count: { likes: number; reposts: number; comments?: number };
  recommendationReason?: string;
};

type FeedCardProps = {
  article: FeedArticleItem;
  layout?: "cards" | "compact";
  featured?: boolean;
  liked?: boolean;
  reposted?: boolean;
};

function cardData(article: FeedArticleItem) {
  const href = articleHref(article);
  const contentType = article.contentType.toUpperCase();
  const typeLabel = formatContentTypeLabel(contentType);
  const dateLabel = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "";
  const abstract = typeof article.typeMetadata?.abstract === "string" ? article.typeMetadata.abstract : "";
  const summary = abstract || article.excerpt || article.subtitle;
  const interviewee = metadataText(article.typeMetadata, "interviewee");
  const version = metadataText(article.typeMetadata, "version");
  const keywords = Array.isArray(article.typeMetadata?.keywords)
    ? article.typeMetadata.keywords.filter((keyword): keyword is string => typeof keyword === "string" && Boolean(keyword.trim()))
    : [];
  const readingMinutes = typeof article.readingTimeMinutes === "number"
    && Number.isInteger(article.readingTimeMinutes)
    && article.readingTimeMinutes > 0
    ? article.readingTimeMinutes
    : undefined;
  return { href, contentType, typeLabel, dateLabel, summary, interviewee, version, keywords, readingMinutes };
}

function FeedCover({ article, typeLabel, href, imageLed = false }: {
  article: FeedArticleItem;
  typeLabel: string;
  href: string;
  imageLed?: boolean;
}) {
  return (
    <Link
      href={href}
      className={imageLed ? "feed-card-cover feed-card-cover--image-led" : "feed-card-cover"}
      aria-label={`Read ${article.title}`}
    >
      {article.coverImageId ? (
        <img
          src={publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`)}
          alt={`Cover image for ${article.title}`}
          loading="lazy"
          width={800}
          height={600}
        />
      ) : (
        <div className="feed-card-typo-cover">
          <span>{article.publication?.name || "THANATOS"} · {typeLabel}</span>
          <strong aria-hidden="true">TH<span>/</span>TS</strong>
        </div>
      )}
    </Link>
  );
}

function FeedByline({ article, showWhy, setShowWhy, recommendationReason }: {
  article: FeedArticleItem;
  showWhy: boolean;
  setShowWhy: (next: boolean) => void;
  recommendationReason?: string;
}) {
  return (
    <div className="feed-card-byline">
      <Link className="avatar avatar-small" href={authorHref(article.author.username)} aria-label={`Profile of ${article.author.name}`}>
        {article.author.avatarUrl ? (
          <img className="avatar-image" src={publicMediaUrl(article.author.avatarUrl)} alt="" referrerPolicy="no-referrer" />
        ) : (
          article.author.name.slice(0, 1).toUpperCase()
        )}
      </Link>
      <Link href={authorHref(article.author.username)}>{article.author.name}</Link>
      {recommendationReason && (
        <button type="button" className="feed-why-btn" onClick={() => setShowWhy(!showWhy)} aria-expanded={showWhy}>
          Why this story
        </button>
      )}
    </div>
  );
}

function FeedEngagement({ article, href, liked, reposted }: {
  article: FeedArticleItem;
  href: string;
  liked: boolean;
  reposted: boolean;
}) {
  return (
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
  );
}

function CompactFeedCard({ article, variant }: { article: FeedArticleItem; variant: string }) {
  const { href, typeLabel, dateLabel, interviewee, readingMinutes } = cardData(article);
  return (
    <article className={`feed-card-compact feed-card-compact--${variant}`}>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
          <span className="tn-badge">{typeLabel}</span>
          {article.publication && (
            <Link href={publicationHref(article.publication.slug)} style={{ fontSize: "0.75rem", color: "var(--fg-soft)" }}>
              {article.publication.name}
            </Link>
          )}
          {interviewee && <span className="feed-card-context">with {interviewee}</span>}
          {dateLabel && (
            <time dateTime={article.publishedAt} style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
              {dateLabel}
            </time>
          )}
          {readingMinutes !== undefined && (
            <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
              {readingMinutes} min
            </span>
          )}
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

function StandardFeedCard({ article, featured, liked, reposted }: Omit<FeedCardProps, "liked" | "reposted"> & { liked: boolean; reposted: boolean }) {
  const [showWhy, setShowWhy] = useState(false);
  const { href, typeLabel, dateLabel, summary, readingMinutes } = cardData(article);
  return (
    <article className={`feed-card feed-card--editorial feed-card--standard${featured ? " feed-card-featured" : ""}`}>
      <FeedCover article={article} typeLabel={typeLabel} href={href} imageLed={featured} />
      <div className="feed-card-body">
        <div className="feed-card-meta-top">
          <div className="feed-card-publication-meta">
            {article.publication && <Link href={publicationHref(article.publication.slug)} className="feed-card-publication">{article.publication.name}</Link>}
            <span className="feed-card-type">{typeLabel}</span>
          </div>
          <span className="feed-card-time">{dateLabel && <time dateTime={article.publishedAt}>{dateLabel}</time>}{readingMinutes !== undefined && <span>{readingMinutes} min read</span>}</span>
        </div>
        <FeedByline article={article} showWhy={showWhy} setShowWhy={setShowWhy} recommendationReason={article.recommendationReason} />
        <h3 className="feed-card-title"><Link href={href}>{article.title}</Link></h3>
        {summary && <p className="feed-card-excerpt">{summary}</p>}
        {article.topics.length > 0 && (
          <ul className="feed-card-topics" aria-label="Topics">
            {article.topics.slice(0, 4).map(({ topic }) => <li key={topic.slug}><Link href={topicHref(topic.slug)}>{topic.name}</Link></li>)}
          </ul>
        )}
        {showWhy && article.recommendationReason && <p className="feed-why-note">{article.recommendationReason}</p>}
        <FeedEngagement article={article} href={href} liked={liked} reposted={reposted} />
      </div>
    </article>
  );
}

function ResearchFeedCard({ article, liked, reposted }: Omit<FeedCardProps, "liked" | "reposted"> & { liked: boolean; reposted: boolean }) {
  const [showWhy, setShowWhy] = useState(false);
  const { href, typeLabel, dateLabel, summary, version, keywords, readingMinutes } = cardData(article);
  return (
    <article className="feed-card feed-card--research feed-card--research-led">
      <FeedCover article={article} typeLabel={typeLabel} href={href} />
      <div className="feed-card-body">
        <div className="feed-card-meta-top">
          <div className="feed-card-publication-meta">
            {article.publication && <Link href={publicationHref(article.publication.slug)} className="feed-card-publication">{article.publication.name}</Link>}
            <span className="feed-card-type">{typeLabel}</span>
          </div>
          <span className="feed-card-time">{dateLabel && <time dateTime={article.publishedAt}>{dateLabel}</time>}{readingMinutes !== undefined && <span>{readingMinutes} min read</span>}</span>
        </div>
        <FeedByline article={article} showWhy={showWhy} setShowWhy={setShowWhy} recommendationReason={article.recommendationReason} />
        <h3 className="feed-card-title"><Link href={href}>{article.title}</Link></h3>
        {summary && <p className="feed-card-excerpt">{summary}</p>}
        {(version || keywords.length > 0) && (
          <div className="feed-card-research-details">
            {version && <span>Version {version}</span>}
            {keywords.length > 0 && <span>Keywords · {keywords.slice(0, 4).join(", ")}</span>}
          </div>
        )}
        {showWhy && article.recommendationReason && <p className="feed-why-note">{article.recommendationReason}</p>}
        <FeedEngagement article={article} href={href} liked={liked} reposted={reposted} />
      </div>
    </article>
  );
}

function SpecializedFeedCard({ article, variant, liked, reposted }: Omit<FeedCardProps, "liked" | "reposted"> & { liked: boolean; reposted: boolean; variant: "investigation" | "interview" | "commentary" }) {
  const [showWhy, setShowWhy] = useState(false);
  const { href, typeLabel, dateLabel, summary, interviewee, readingMinutes } = cardData(article);
  return (
    <article className={`feed-card feed-card--${variant} feed-card--${variant}-led`}>
      <FeedCover article={article} typeLabel={typeLabel} href={href} imageLed={variant === "investigation"} />
      <div className="feed-card-body">
        <div className="feed-card-meta-top">
          <div className="feed-card-publication-meta">
            {variant === "investigation" && <span className="feed-card-context">Documented investigation</span>}
            {interviewee && <span className="feed-card-context">with {interviewee}</span>}
            {article.publication && <Link href={publicationHref(article.publication.slug)} className="feed-card-publication">{article.publication.name}</Link>}
            <span className="feed-card-type">{typeLabel}</span>
          </div>
          <span className="feed-card-time">{dateLabel && <time dateTime={article.publishedAt}>{dateLabel}</time>}{readingMinutes !== undefined && <span>{readingMinutes} min read</span>}</span>
        </div>
        <FeedByline article={article} showWhy={showWhy} setShowWhy={setShowWhy} recommendationReason={article.recommendationReason} />
        <h3 className="feed-card-title"><Link href={href}>{article.title}</Link></h3>
        {summary && <p className="feed-card-excerpt">{summary}</p>}
        {showWhy && article.recommendationReason && <p className="feed-why-note">{article.recommendationReason}</p>}
        <FeedEngagement article={article} href={href} liked={liked} reposted={reposted} />
      </div>
    </article>
  );
}

export function FeedCard(props: FeedCardProps) {
  const { article, layout = "cards", featured = false } = props;
  const liked = Boolean(props.liked);
  const reposted = Boolean(props.reposted);
  const contentType = article.contentType.toUpperCase();
  const variant = RESEARCH_TYPES.has(contentType)
    ? "research"
    : contentType === "INVESTIGATION"
      ? "investigation"
      : contentType === "INTERVIEW"
        ? "interview"
        : ["ESSAY", "OPINION", "ANALYSIS", "REVIEW"].includes(contentType)
          ? "commentary"
          : "editorial";

  if (layout === "compact") {
    return <CompactFeedCard article={article} variant={variant} />;
  }

  if (variant === "research") return <ResearchFeedCard {...props} liked={liked} reposted={reposted} />;
  if (variant === "investigation") return <SpecializedFeedCard {...props} variant="investigation" liked={liked} reposted={reposted} />;
  if (variant === "interview") return <SpecializedFeedCard {...props} variant="interview" liked={liked} reposted={reposted} />;
  if (variant === "commentary") return <SpecializedFeedCard {...props} variant="commentary" liked={liked} reposted={reposted} />;
  return <StandardFeedCard {...props} featured={featured} liked={liked} reposted={reposted} />;
}
