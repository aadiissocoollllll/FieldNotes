"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  EmptyFeedSuggestions,
  FeedList,
  FeedTabs,
  FilterDrawer,
  type FeedArticleItem,
  type FeedFilters,
  type FeedTabId
} from "@/components/feed";
import { FollowButton } from "@/components/reader-actions";

const VALID_TABS = new Set<FeedTabId>(["for-you", "following", "latest", "research", "editorial"]);
const LAYOUT_KEY = "thanatos:feed-layout";

type FollowsPayload = {
  authors: { name: string; username: string }[];
  publications: { id: string; name: string; slug: string }[];
  topics: { id: string; name: string; slug: string }[];
};

function FollowingFeedContent({ basePath = "/following" }: { basePath?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const initialTab = (searchParams.get("tab") as FeedTabId) || "for-you";
  const [tab, setTab] = useState<FeedTabId>(VALID_TABS.has(initialTab) ? initialTab : "for-you");
  const [filters, setFilters] = useState<FeedFilters>({
    topic: searchParams.get("topic") || "",
    publication: searchParams.get("publication") || "",
    section: searchParams.get("section") || "",
    since: searchParams.get("since") || "",
    q: searchParams.get("q") || ""
  });
  const [layout, setLayout] = useState<"cards" | "compact">("cards");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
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
  const [follows, setFollows] = useState<FollowsPayload | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const requestGeneration = useRef(0);
  const inFlightPages = useRef(new Set<string>());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_KEY);
      if (saved === "cards" || saved === "compact") setLayout(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/signin?next=${encodeURIComponent(basePath)}`);
    }
  }, [authLoading, user, router, basePath]);

  useEffect(() => {
    const key = `thanatos:feed-scroll:${tab}`;
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const y = Number(saved);
      if (Number.isFinite(y) && y > 0) window.setTimeout(() => window.scrollTo(0, y), 120);
    }
    const onScroll = () => {
      sessionStorage.setItem(key, String(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [tab]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (tab !== "for-you") params.set("tab", tab);
    if (filters.topic) params.set("topic", filters.topic);
    if (filters.publication) params.set("publication", filters.publication);
    if (filters.section) params.set("section", filters.section);
    if (filters.since) params.set("since", filters.since);
    if (filters.q) params.set("q", filters.q);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${basePath}?${qs}` : basePath);
  }, [tab, filters, basePath]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api<{ topics: { name: string; slug: string }[] }>("/public/topics"),
      api<{ publications: { name: string; slug: string }[] }>("/public/publications?pageSize=50"),
      api<FollowsPayload>("/users/following")
    ])
      .then(([t, p, f]) => {
        setTopics(t.topics);
        setPublications(p.publications);
        setFollows(f);
      })
      .catch(() => undefined);
  }, [user, reloadTick]);

  const fetchFeed = useCallback(async (targetPage: number, append: boolean) => {
    if (!user) return;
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
    const query = new URLSearchParams({
      tab,
      page: String(targetPage),
      pageSize: "12"
    });
    if (filters.topic) query.set("topic", filters.topic);
    if (filters.publication) query.set("publication", filters.publication);
    if (filters.section) query.set("section", filters.section);
    if (filters.since) query.set("since", filters.since);
    if (filters.q.trim()) query.set("q", filters.q.trim());

    try {
      const data = await api<{
        articles: FeedArticleItem[];
        pagination: { page: number; totalPages: number };
      }>(`/feed?${query}`);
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

      if (data.articles.length > 0) {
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
        setError(problem instanceof ApiError ? problem.message : "Could not load your feed.");
      }
    } finally {
      inFlightPages.current.delete(requestKey);
      if (generation === requestGeneration.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [user, tab, filters]);

  useEffect(() => {
    if (user) {
      void fetchFeed(1, false);
      return;
    }
    requestGeneration.current += 1;
  }, [user, fetchFeed, reloadTick]);

  useEffect(() => () => {
    requestGeneration.current += 1;
  }, []);

  function switchLayout(next: "cards" | "compact") {
    setLayout(next);
    try { localStorage.setItem(LAYOUT_KEY, next); } catch { /* ignore */ }
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  if (authLoading || !user) {
    return <main className="feed-shell"><p style={{ color: "var(--fg-muted)" }}>Loading your feed…</p></main>;
  }

  return (
    <main className="feed-shell">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Your feed" }]} />

      <header className="feed-header">
        <div>
          <span className="tn-eyebrow">Personalized Feed</span>
          <h1>Your feed</h1>
          <p>Work from the authors, publications, and topics you follow — with transparent ranking signals.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <button type="button" className="tn-btn" onClick={() => setManageOpen((v) => !v)}>
            Manage follows ({(follows?.authors.length || 0) + (follows?.publications.length || 0) + (follows?.topics.length || 0)})
          </button>
          <Link href="/discover" className="tn-btn tn-btn-ghost">Discover all ↗</Link>
        </div>
      </header>

      {manageOpen && follows && (
        <section style={{ padding: "1.25rem", margin: "1.25rem 0", border: "1px solid var(--border)", background: "var(--bg-subtle)" }} aria-label="Manage followed entities">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <strong style={{ fontSize: "0.95rem" }}>Followed authors, publications &amp; topics</strong>
            <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={() => setManageOpen(false)}>Close</button>
          </div>
          <div className="suggestions-grid" style={{ marginTop: 0 }}>
            <div>
              <h3 style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)" }}>Authors ({follows.authors.length})</h3>
              {follows.authors.length === 0 ? <p style={{ fontSize: "0.8rem", color: "var(--fg-muted)" }}>None yet.</p> : follows.authors.map((a) => (
                <div key={a.username} className="suggestion-row">
                  <Link href={`/authors/${a.username}`}>{a.name}</Link>
                  <FollowButton kind="authors" value={a.username} label={a.name} onChange={() => setReloadTick((t) => t + 1)} />
                </div>
              ))}
            </div>
            <div>
              <h3 style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)" }}>Publications ({follows.publications.length})</h3>
              {follows.publications.length === 0 ? <p style={{ fontSize: "0.8rem", color: "var(--fg-muted)" }}>None yet.</p> : follows.publications.map((p) => (
                <div key={p.slug} className="suggestion-row">
                  <Link href={`/publications/${p.slug}`}>{p.name}</Link>
                  <FollowButton kind="publications" value={p.slug} label={p.name} onChange={() => setReloadTick((t) => t + 1)} />
                </div>
              ))}
            </div>
            <div>
              <h3 style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)" }}>Topics ({follows.topics.length})</h3>
              {follows.topics.length === 0 ? <p style={{ fontSize: "0.8rem", color: "var(--fg-muted)" }}>None yet.</p> : follows.topics.map((t) => (
                <div key={t.slug} className="suggestion-row">
                  <Link href={`/topics/${t.slug}`}>{t.name}</Link>
                  <FollowButton kind="topics" value={t.slug} label={t.name} onChange={() => setReloadTick((x) => x + 1)} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="feed-tabs-bar">
        <FeedTabs active={tab} onChange={(next) => setTab(next)} />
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
          {topics.slice(0, 10).map((t) => (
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

      <FeedList
        articles={articles}
        layout={layout}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        error={error}
        likedIds={likedIds}
        repostedIds={repostedIds}
        onLoadMore={() => void fetchFeed(page + 1, true)}
        onRetry={() => void fetchFeed(1, false)}
        emptyContent={
          <EmptyFeedSuggestions onFollowed={() => setReloadTick((t) => t + 1)} />
        }
      />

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

export function FollowingView({ basePath = "/following" }: { basePath?: string }) {
  return (
    <Suspense fallback={<main className="feed-shell"><p style={{ color: "var(--fg-muted)" }}>Loading your feed…</p></main>}>
      <FollowingFeedContent basePath={basePath} />
    </Suspense>
  );
}
