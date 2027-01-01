"use client";

import { useEffect, useRef } from "react";
import { FeedCard, type FeedArticleItem } from "./feed-card";

export function FeedList({
  articles,
  layout,
  loading,
  loadingMore,
  hasMore,
  error,
  likedIds,
  repostedIds,
  onLoadMore,
  onRetry,
  emptyContent
}: {
  articles: FeedArticleItem[];
  layout: "cards" | "compact";
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string;
  likedIds: Set<string>;
  repostedIds: Set<string>;
  onLoadMore: () => void;
  onRetry: () => void;
  emptyContent?: React.ReactNode;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || loading || loadingMore) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore();
      },
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore]);

  if (loading) {
    return (
      <div className={layout === "compact" ? "feed-grid-compact" : "feed-grid-cards"} aria-label="Loading feed">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="tn-skeleton" style={{ height: layout === "compact" ? 88 : idx === 0 ? 280 : 152 }} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state" role="alert">
        <h2>Feed unavailable</h2>
        <p>{error}</p>
        <button type="button" className="tn-btn tn-btn-primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (articles.length === 0) {
    return <>{emptyContent || (
      <div className="empty-state">
        <h2>No matching documents</h2>
        <p>Try widening your filters or exploring all published work in Discover.</p>
      </div>
    )}</>;
  }

  return (
    <>
      <div className={layout === "compact" ? "feed-grid-compact" : "feed-grid-cards"}>
        {articles.map((article, index) => (
          <FeedCard
            key={article.id}
            article={article}
            layout={layout}
            featured={layout === "cards" && index === 0}
            liked={likedIds.has(article.id)}
            reposted={repostedIds.has(article.id)}
          />
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} style={{ display: "flex", justifyContent: "center", paddingTop: "2rem" }}>
          <button
            type="button"
            className="tn-btn"
            disabled={loadingMore}
            onClick={onLoadMore}
          >
            {loadingMore ? "Loading more…" : "Load more"}
          </button>
        </div>
      )}
    </>
  );
}
