"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";

type SearchArticle = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  publishedAt: string;
  author: { name: string; username: string };
  publication: { name: string; slug: string };
};

type SearchResult = {
  articles: SearchArticle[];
  topics: { name: string; slug: string }[];
  publications: { name: string; slug: string; description: string }[];
  authors: { name: string; username: string; avatarUrl: string | null; bio: string }[];
};

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q")?.trim() || "";
  const initialType = searchParams.get("type") || "all";
  const [query, setQuery] = useState(initialQuery);
  const [submitted, setSubmitted] = useState(initialQuery);
  const [type, setType] = useState(["all","articles","topics","publications","authors"].includes(initialType) ? initialType : "all");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    if (!next) return;
    setSubmitted(next);
  }

  const hasResults = result && (
    result.articles.length || result.topics.length || result.publications.length || result.authors.length
  );

  return (
    <div className="search-page">
      <header className="search-page-header">
        <span className="eyebrow"><span className="eyebrow-line" /> THANATOS / GLOBAL SEARCH</span>
        <h1>Follow a question.</h1>
        <form className="global-search-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="global-search">Search THANATOS</label>
          <input id="global-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search articles, topics, authors, publications" />
          <button className="button button-dark" type="submit" disabled={!query.trim()}>Search</button>
        </form>
        <div className="search-type-tabs" role="tablist" aria-label="Search type">
          {[["all", "All"], ["articles", "Articles"], ["topics", "Topics"], ["publications", "Publications"], ["authors", "Authors"]].map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={type === value} className={type === value ? "selected" : ""} onClick={() => setType(value)}>{label}</button>
          ))}
        </div>
      </header>

      <main className="search-results">
        {!submitted && <div className="search-suggestions"><span>TRY A QUESTION</span><button type="button" onClick={() => { setQuery("public policy"); setSubmitted("public policy"); }}>Public policy</button><button type="button" onClick={() => { setQuery("technology"); setSubmitted("technology"); }}>Technology</button><button type="button" onClick={() => { setQuery("history"); setSubmitted("history"); }}>History</button></div>}
        {loading && <div className="empty-state"><span className="loading-dot" /><h3>Searching the public record</h3></div>}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!loading && submitted && !hasResults && <div className="empty-state"><span className="empty-icon">⌕</span><h3>No public matches for “{submitted}”</h3><p>Try another phrase or change the result type.</p></div>}
        {!loading && result && hasResults && (
          <>
            {result.articles.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Articles</h2><span>{result.articles.length}</span></div>{result.articles.map((article) => <article className="search-result-row" key={article.id}><time>{new Date(article.publishedAt).toLocaleDateString()}</time><div><h3><Link href={`/article/${article.publication.slug}/${article.slug}`}>{article.title}</Link></h3>{article.subtitle && <p>{article.subtitle}</p>}<small>By <Link href={`/authors/${article.author.username}`}>{article.author.name}</Link> · <Link href={`/publications/${article.publication.slug}`}>{article.publication.name}</Link></small></div></article>)}</section>}
            {result.topics.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Topics</h2><span>{result.topics.length}</span></div><div className="search-link-grid">{result.topics.map((topic) => <Link key={topic.slug} href={`/topics/${topic.slug}`}>{topic.name}<span>↗</span></Link>)}</div></section>}
            {result.publications.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Publications</h2><span>{result.publications.length}</span></div><div className="search-link-grid">{result.publications.map((publication) => <Link key={publication.slug} href={`/publications/${publication.slug}`}><b>{publication.name}</b><small>{publication.description || "Independent publication"}</small><span>↗</span></Link>)}</div></section>}
            {result.authors.length > 0 && <section className="search-result-section"><div className="search-section-heading"><h2>Authors</h2><span>{result.authors.length}</span></div><div className="search-link-grid">{result.authors.map((author) => <Link key={author.username} href={`/authors/${author.username}`}><b>{author.name}</b><small>@{author.username}</small><span>↗</span></Link>)}</div></section>}
          </>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="page-loading">Preparing search…</div>}>
      <SearchContent />
    </Suspense>
  );
}
