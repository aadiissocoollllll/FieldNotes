"use client";

import Link from "next/link";
import { Suspense, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  FeedList,
  FeedTabs,
  FilterDrawer,
  type FeedArticleItem,
  type FeedFilters,
  type FeedTabId
} from "@/components/feed";

const VALID_TABS = new Set<FeedTabId>(["for-you", "following", "latest", "research", "editorial"]);
const LAYOUT_KEY = "thanatos:discover-layout";

function DiscoverContent({ basePath = "/discover" }: { basePath?: string }) {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as FeedTabId) || "latest";
  const [tab, setTab] = useState<FeedTabId>(VALID_TABS.has(initialTab) ? initialTab : "latest");
  const [filters, setFilters] = useState<FeedFilters>({
    topic: searchParams.get("topic") || "",
    publication: searchParams.get("publication") || "",
    section: searchParams.get("section") || "",
    since: searchParams.get("since") || "",
    q: searchParams.get("q") || ""
  });
  const deferredQ = useDeferredValue(filters.q);
  const [layout, setLayout] = useState<"cards" | "compact">("cards");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [articles, setArticles] = useState<FeedArticleItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [repostedIds, setRepostedIds] = useState<Set<string>>(new Set());
  const [topics, setTopics] = useState<{ name: string; slug: string }[]>([]);
  const [publications, setPublications] = useState<{ name: string; slug: string }[]>([]);
  const requestGeneration = useRef(0);
  const inFlightPages = useRef(new Set<string>());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_KEY);
      if (saved === "cards" || saved === "compact") setLayout(saved);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    Promise.all([
      api<{ topics: { name: string; slug: string }[] }>("/public/topics"),
      api<{ publications: { name: string; slug: string }[] }>("/public/publications?pageSize=50")
    ])
      .then(([t, p]) => {
        setTopics(t.topics);
        setPublications(p.publications);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (tab !== "latest") params.set("tab", tab);
    if (filters.topic) params.set("topic", filters.topic);
    if (filters.publication) params.set("publication", filters.publication);
    if (filters.section) params.set("section", filters.section);
    if (filters.since) params.set("since", filters.since);
    if (filters.q) params.set("q", filters.q);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${basePath}?${qs}` : basePath);
  }, [tab, filters, basePath]);

  const fetchItems = useCallback(async (targetPage: number, append: boolean) => {
    const generation = append ? requestGeneration.current : requestGeneration.current + 1;
    if (!append) requestGeneration.current = generation;
    const requestKey = `${generation}:${targetPage}`;
    if (inFlightPages.current.has(requestKey)) return;
    inFlightPages.current.add(requestKey);
    if (append) setLoadingMore(true);
    else {
      setLoading(true);
      setLoadingMore(false);
    }
    setError("");
    const query = new URLSearchParams({ page: String(targetPage), pageSize: "12" });
    if (deferredQ.trim()) query.set("q", deferredQ.trim());
    if (filters.topic) query.set("topic", filters.topic);
    if (filters.publication) query.set("publication", filters.publication);
    if (filters.section) query.set("section", filters.section);
    if (filters.since) query.set("since", filters.since);

    let endpoint = "/public/articles";
    if (user && (tab === "following" || tab === "for-you")) {
      query.set("tab", tab);
      endpoint = "/feed";
    } else if (tab === "research") {
      query.set("tab", "research");
    } else if (tab === "editorial") {
      query.set("tab", "editorial");
    }

    try {
      const data = await api<{
        articles: FeedArticleItem[];
        pagination: { page: number; totalPages: number };
      }>(`${endpoint}?${query}`);
      if (generation !== requestGeneration.current) return;
      setArticles((current) => {
        if (!append) return data.articles;
        const existingIds = new Set(current.map(({ id }) => id));
        return [...current, ...data.articles.filter(({ id }) => {
          if (existingIds.has(id)) return false;
          existingIds.add(id);
          return true;
        })];
      });
      setPage(data.pagination.page);
      setHasMore(data.pagination.page < data.pagination.totalPages);

      if (user && data.articles.length > 0) {
        const ids = data.articles.map((a) => a.id).join(",");
        api<{ likedArticleIds: string[]; repostedArticleIds: string[] }>(`/reader/reactions?ids=${ids}`)
          .then((rx) => {
            if (generation !== requestGeneration.current) return;
            const pageIds = new Set(data.articles.map(({ id }) => id));
            setLikedIds((previous) => new Set([
              ...[...previous].filter((id) => !pageIds.has(id)),
              ...rx.likedArticleIds
            ]));
            setRepostedIds((previous) => new Set([
              ...[...previous].filter((id) => !pageIds.has(id)),
              ...rx.repostedArticleIds
            ]));
          })
          .catch(() => undefined);
      }
    } catch (problem) {
      if (generation === requestGeneration.current) {
        setError(problem instanceof ApiError ? problem.message : "Could not load published records.");
      }
    } finally {
      inFlightPages.current.delete(requestKey);
      if (generation === requestGeneration.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [user, tab, deferredQ, filters.topic, filters.publication, filters.section, filters.since]);

  useEffect(() => {
    void fetchItems(1, false);
  }, [fetchItems]);

  useEffect(() => () => {
    requestGeneration.current += 1;
  }, []);

  function switchLayout(next: "cards" | "compact") {
    setLayout(next);
    try { localStorage.setItem(LAYOUT_KEY, next); } catch { /* ignore */ }
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <main className="feed-shell">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Discover" }]} />

      <header className="feed-header">
        <div>
          <span className="tn-eyebrow">The Public Record</span>
          <h1>Discover</h1>
          <p>Published editorial reporting, scholarly research, and independent publications.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <Link href={user ? "/following" : "/signin?next=/following"} className="tn-btn">
            Your feed
          </Link>
          <Link href="/sections" className="tn-btn tn-btn-ghost">Sections</Link>
          <Link href="/feed.xml" className="tn-btn tn-btn-ghost">RSS ↗</Link>
        </div>
      </header>

      <div className="feed-tabs-bar">
        <FeedTabs active={tab} onChange={setTab} />
        <div className="feed-controls">
          <button type="button" className="tn-btn tn-btn-sm" onClick={() => setDrawerOpen(true)}>
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          <div className="feed-view-toggle" role="group" aria-label="View layout">
            <button type="button" className={layout === "cards" ? "active" : ""} onClick={() => switchLayout("cards")}>Cards</button>
            <button type="button" className={layout === "compact" ? "active" : ""} onClick={() => switchLayout("compact")}>List</button>
          </div>
        </div>
      </div>

      {topics.length > 0 && (
        <div className="feed-pill-row" role="group" aria-label="Quick topic filter">
          <button
            type="button"
            className={!filters.topic ? "feed-pill active" : "feed-pill"}
            onClick={() => setFilters((f) => ({ ...f, topic: "" }))}
          >
            All topics
          </button>
          {topics.slice(0, 12).map((t) => (
            <button
              key={t.slug}
              type="button"
              className={filters.topic === t.slug ? "feed-pill active" : "feed-pill"}
              onClick={() => setFilters((f) => ({ ...f, topic: f.topic === t.slug ? "" : t.slug }))}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}

      {!user && tab === "following" ? (
        <div className="empty-state">
          <h3>Sign in to view your Following feed</h3>
          <p>Follow authors, publications, and topics to gather their published work in one stream.</p>
          <Link href="/signin?next=/following" className="tn-btn tn-btn-primary">Sign in</Link>
        </div>
      ) : (
        <FeedList
          articles={articles}
          layout={layout}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          error={error}
          likedIds={likedIds}
          repostedIds={repostedIds}
          onLoadMore={() => void fetchItems(page + 1, true)}
          onRetry={() => void fetchItems(1, false)}
        />
      )}

      <FilterDrawer
        open={drawerOpen}
        filters={filters}
        topics={topics}
        publications={publications}
        onChange={setFilters}
        onReset={() => setFilters({ topic: "", publication: "", section: "", since: "", q: "" })}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}

export function DiscoverView({ basePath = "/discover" }: { basePath?: string }) {
  return (
    <Suspense fallback={<main className="feed-shell"><p style={{ color: "var(--fg-muted)" }}>Loading Discover…</p></main>}>
      <DiscoverContent basePath={basePath} />
    </Suspense>
  );
}
