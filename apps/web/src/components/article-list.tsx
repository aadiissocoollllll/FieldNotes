"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { articleHref, authorHref, publicationHref, topicHref } from "@/lib/links";
import { publicMediaUrl } from "@/lib/media";
import { useAuth } from "@/lib/auth";
import { ArticleEngagementActions } from "@/components/reader-actions";

type ArticleCard = {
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

type Pagination = { page: number; pageSize: number; total: number; totalPages: number };

export function ArticleList({
  search = "",
  section,
  topic,
  publication,
  author,
  format,
  contentType,
  since,
  following = false,
  recommended = false
}: {
  search?: string;
  section?: string;
  topic?: string;
  publication?: string;
  author?: string;
  format?: string;
  contentType?: string;
  since?: string;
  following?: boolean;
  recommended?: boolean;
}) {
  const { user } = useAuth();
  const [articles, setArticles] = useState<ArticleCard[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 12, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [likedArticleIds, setLikedArticleIds] = useState<Set<string>>(new Set());
  const [repostedArticleIds, setRepostedArticleIds] = useState<Set<string>>(new Set());
  const [reactionError, setReactionError] = useState("");

  useEffect(() => {
    let active = true;
    setState("loading");
    const query = new URLSearchParams({ page: String(page), pageSize: "12" });
    if (!following && !recommended) {
      if (search) query.set("q", search);
      if (section) query.set("section", section);
      if (topic) query.set("topic", topic);
      if (publication) query.set("publication", publication);
      if (author) query.set("author", author);
      if (format) query.set("format", format);
      if (contentType) query.set("contentType", contentType);
      if (since) query.set("since", since);
    }
    const endpoint = recommended ? "/reader/recommendations" : following ? "/reader/feed" : "/public/articles";
    api<{ articles: ArticleCard[]; pagination: Pagination }>(`${endpoint}?${query}`)
      .then(({ articles: items, pagination: result }) => {
        if (active) {
          setArticles(items);
          setPagination(result);
          setState("ready");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(error instanceof ApiError ? error.message : "The publication service is unavailable right now. Try again shortly.");
          setState("error");
          setPagination({ page: 1, pageSize: 12, total: 0, totalPages: 0 });
        }
      });
    return () => { active = false; };
  }, [page, search, section, topic, publication, author, format, contentType, since, following, recommended, retryCount]);

  useEffect(() => {
    let active = true;
    setLikedArticleIds(new Set());
    setRepostedArticleIds(new Set());
    setReactionError("");
    if (!user || articles.length === 0) return () => { active = false; };
    const ids = new URLSearchParams({ ids: articles.map(({ id }) => id).join(",") });
    api<{ likedArticleIds: string[]; repostedArticleIds: string[] }>(`/reader/reactions?${ids}`)
      .then(({ likedArticleIds: liked, repostedArticleIds: reposted }) => {
        if (active) {
          setLikedArticleIds(new Set(liked));
          setRepostedArticleIds(new Set(reposted));
        }
      })
      .catch(() => {
        if (active) setReactionError("Reaction states are temporarily unavailable.");
      });
    return () => { active = false; };
  }, [articles, user]);

  useEffect(() => {
    setPage(1);
  }, [search, section, topic, publication, author, format, contentType, since, following, recommended]);

  if (state === "loading") {
    return (
      <div className="article-grid loading-grid" aria-label="Loading published work">
        <span className="tn-skeleton" style={{ minHeight: 160 }} />
        <span className="tn-skeleton" style={{ minHeight: 160 }} />
        <span className="tn-skeleton" style={{ minHeight: 160 }} />
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="empty-state" role="alert">
        <span className="empty-icon">↗</span>
        <h3>Work is taking a moment</h3>
        <p>{errorMessage}</p>
        <button className="tn-btn" type="button" onClick={() => setRetryCount((current) => current + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">✳</span>
        <h3>
          {recommended
            ? "Your recommendations are taking shape"
            : following
              ? "Your feed is ready to follow"
              : search || section || topic || publication || author || format || since
                ? "No work matches these filters"
                : "No published work yet"}
        </h3>
        <p>
          {recommended
            ? "Follow topics and explore public work to build a more relevant reading list."
            : following
              ? "Follow an author, publication, or topic and new work will appear here."
              : search || section || topic || publication || author || format || since
                ? "Try a different search or remove one of the filters."
                : "Published articles, research notes, and papers will appear here."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="article-grid">
        {articles.map((article) => {
          const research = article.contentType.startsWith("RESEARCH") || ["WHITE_PAPER", "TECHNICAL_REPORT", "POLICY_BRIEF", "WORKING_PAPER", "CASE_STUDY", "DATASET"].includes(article.contentType);
          const abstract = typeof article.typeMetadata?.abstract === "string" ? article.typeMetadata.abstract : "";
          const keywords = Array.isArray(article.typeMetadata?.keywords) ? article.typeMetadata.keywords.filter((item): item is string => typeof item === "string") : [];
          const detailHref = articleHref(article);
          return (
            <article className="story-card" key={article.id}>
              <div className="story-copy">
                <div className="story-kicker">
                  <span>{article.contentType.replaceAll("_", " ")}</span>
                  <time dateTime={article.publishedAt}>
                    {new Date(article.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </time>
                  {typeof article.readingTimeMinutes === "number" && article.readingTimeMinutes > 0 && (
                    <span>{article.readingTimeMinutes} min read</span>
                  )}
                </div>
                <h3><Link href={detailHref}>{article.title}</Link></h3>
                {article.subtitle && <p className="story-subtitle">{article.subtitle}</p>}
                {research && abstract ? <p className="research-abstract">{abstract}</p> : <p>{article.excerpt}</p>}
                {recommended && article.recommendationReason && <p className="story-recommendation-reason">{article.recommendationReason}</p>}
                {research && keywords.length > 0 && (
                  <ul className="research-keywords" aria-label="Keywords">
                    {keywords.slice(0, 5).map((keyword) => <li key={keyword}>{keyword}</li>)}
                  </ul>
                )}
                <div className="story-byline">
                  <Link className="avatar avatar-small" href={authorHref(article.author.username)} aria-label={`View ${article.author.name}'s profile`}>
                    {article.author.avatarUrl ? <img className="avatar-image" src={publicMediaUrl(article.author.avatarUrl)} alt="" referrerPolicy="no-referrer" /> : article.author.name.slice(0, 1)}
                  </Link>
                  <Link href={authorHref(article.author.username)}>{article.author.name}</Link>
                  {article.publication && (
                    <>
                      <span className="byline-dot">·</span>
                      <Link href={publicationHref(article.publication.slug)}>{article.publication.name}</Link>
                    </>
                  )}
                </div>
                {article.topics.length > 0 && (
                  <ul className="story-topics">
                    {article.topics.map(({ topic: item }) => (
                      <li key={item.slug}><Link href={topicHref(item.slug)}>{item.name}</Link></li>
                    ))}
                  </ul>
                )}
                <ArticleEngagementActions
                  articleId={article.id}
                  detailHref={detailHref}
                  likeCount={article._count.likes}
                  repostCount={article._count.reposts}
                  commentCount={article._count.comments}
                  initiallyLiked={likedArticleIds.has(article.id)}
                  initiallyReposted={repostedArticleIds.has(article.id)}
                />
              </div>
            </article>
          );
        })}
      </div>
      {reactionError && <p className="reader-action-error" role="status">{reactionError}</p>}
      {pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Document pages">
          <button type="button" className="tn-btn tn-btn-sm" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>← Previous</button>
          <span>Page {pagination.page} of {pagination.totalPages} · {pagination.total} works</span>
          <button type="button" className="tn-btn tn-btn-sm" onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))} disabled={page >= pagination.totalPages}>Next →</button>
        </nav>
      )}
    </>
  );
}
