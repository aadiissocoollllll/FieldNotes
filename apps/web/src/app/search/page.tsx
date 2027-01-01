"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { articleHref, authorHref, publicationHref, topicHref } from "@/lib/links";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SearchResultsTabs, type SearchTab } from "@/components/command";

type SearchArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  contentType?: string;
  publishedAt: string;
  author: { name: string; username: string };
  publication: { name: string; slug: string } | null;
};

type SearchResult = {
  articles: SearchArticle[];
  topics: { name: string; slug: string }[];
  publications: { name: string; slug: string; description: string }[];
  authors: { name: string; username: string; avatarUrl: string | null; bio: string }[];
};

const VALID_TYPES = new Set<SearchTab>(["all", "articles", "authors", "publications", "topics"]);

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q")?.trim() || "";
  const rawType = (searchParams.get("type") || "all") as SearchTab;
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);
  const [type, setType] = useState<SearchTab>(VALID_TYPES.has(rawType) ? rawType : "all");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (submitted) params.set("q", submitted);
    if (type !== "all") params.set("type", type);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/search?${qs}` : "/search");
  }, [submitted, type]);

  useEffect(() => {
    if (!submitted) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api<SearchResult>(`/public/search?q=${encodeURIComponent(submitted)}&type=${type}`, { signal: controller.signal })
      .then(setResult)
      .catch((problem: unknown) => {
        if (!(problem instanceof DOMException && problem.name === "AbortError")) {
          setError(problem instanceof Error ? problem.message : "Search is unavailable.");
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [submitted, type]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    if (!next) return;
    setSubmitted(next);
  }

  const hasResults = result && (
    result.articles.length || result.topics.length || result.publications.length || result.authors.length
  );

  const counts: Partial<Record<SearchTab, number>> | undefined = result ? {
    all: result.articles.length + result.authors.length + result.publications.length + result.topics.length,
    articles: result.articles.length,
    authors: result.authors.length,
    publications: result.publications.length,
    topics: result.topics.length
  } : undefined;

  return (
    <main className="feed-shell" style={{ maxWidth: 980 }}>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <header style={{ paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
        <span className="tn-eyebrow">Global Search</span>
        <h1 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "clamp(2.1rem, 4vw, 3.2rem)", fontWeight: 400, margin: "0.45rem 0 1.25rem" }}>
          Follow a question.
        </h1>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <label className="sr-only" htmlFor="global-search">Search THANATOS</label>
          <input
            id="global-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search documents, authors, publications, topics…"
            style={{
              flex: "1 1 280px",
              height: "2.7rem",
              padding: "0 0.9rem",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-control)",
              background: "var(--bg-elevated)",
              color: "var(--fg)",
              fontSize: "0.95rem"
            }}
          />
          <button className="tn-btn tn-btn-primary" type="submit" disabled={!query.trim()} style={{ height: "2.7rem" }}>
            Search
          </button>
        </form>
      </header>

      <div className="feed-tabs-bar">
        <SearchResultsTabs active={type} counts={counts} onChange={setType} />
      </div>

      {!submitted && (
        <div className="feed-pill-row" style={{ marginTop: "1rem" }}>
          <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)", alignSelf: "center", marginRight: "0.35rem" }}>
            Try:
          </span>
          {["research", "policy", "technology", "climate"].map((term) => (
            <button key={term} type="button" className="feed-pill" onClick={() => { setQuery(term); setSubmitted(term); }}>
              {term}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
          <div className="tn-skeleton" style={{ height: 84 }} />
          <div className="tn-skeleton" style={{ height: 84 }} />
        </div>
      )}

      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}

      {!loading && submitted && !hasResults && (
        <div className="empty-state" style={{ marginTop: "1.5rem" }}>
          <h3>No matches for “{submitted}”</h3>
          <p>Try a broader term or switch to the All tab.</p>
        </div>
      )}

      {!loading && result && hasResults && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem", marginTop: "1rem" }}>
          {result.articles.length > 0 && (
            <section>
              <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.55rem", fontWeight: 400, margin: "0 0 0.75rem" }}>
                Documents ({result.articles.length})
              </h2>
              <div style={{ borderTop: "1px solid var(--border)" }}>
                {result.articles.map((article) => (
                  <article key={article.id} style={{ padding: "1rem 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", color: "var(--fg-muted)", marginBottom: "0.25rem" }}>
                      {(article.contentType || "ARTICLE").replaceAll("_", " ")} · {new Date(article.publishedAt).toLocaleDateString()}
                    </div>
                    <h3 style={{ margin: "0 0 0.25rem", fontFamily: "var(--font-editorial-display)", fontSize: "1.35rem", fontWeight: 400 }}>
                      <Link href={articleHref(article)}>{article.title}</Link>
                    </h3>
                    {article.subtitle && <p style={{ margin: "0 0 0.35rem", fontSize: "0.9rem", color: "var(--fg-soft)" }}>{article.subtitle}</p>}
                    <small style={{ fontSize: "0.8rem", color: "var(--fg-muted)" }}>
                      By <Link href={authorHref(article.author.username)} style={{ color: "var(--fg)" }}>{article.author.name}</Link>
                      {article.publication && <> · <Link href={publicationHref(article.publication.slug)} style={{ color: "var(--fg)" }}>{article.publication.name}</Link></>}
                    </small>
                  </article>
                ))}
              </div>
            </section>
          )}

          {result.publications.length > 0 && (
            <section>
              <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.55rem", fontWeight: 400, margin: "0 0 0.75rem" }}>
                Publications ({result.publications.length})
              </h2>
              <div className="contributors-grid">
                {result.publications.map((pub) => (
                  <Link key={pub.slug} href={publicationHref(pub.slug)} className="contributor-card">
                    <div>
                      <strong>{pub.name}</strong>
                      <small>{pub.description || "Independent publication"}</small>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {result.authors.length > 0 && (
            <section>
              <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.55rem", fontWeight: 400, margin: "0 0 0.75rem" }}>
                Authors ({result.authors.length})
              </h2>
              <div className="contributors-grid">
                {result.authors.map((author) => (
                  <Link key={author.username} href={authorHref(author.username)} className="contributor-card">
                    <div>
                      <strong>{author.name}</strong>
                      <small>@{author.username}</small>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {result.topics.length > 0 && (
            <section>
              <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.55rem", fontWeight: 400, margin: "0 0 0.75rem" }}>
                Topics ({result.topics.length})
              </h2>
              <div className="feed-pill-row">
                {result.topics.map((topic) => (
                  <Link key={topic.slug} href={topicHref(topic.slug)} className="feed-pill">{topic.name} ↗</Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<main className="feed-shell"><p style={{ color: "var(--fg-muted)" }}>Preparing search…</p></main>}>
      <SearchContent />
    </Suspense>
  );
}
