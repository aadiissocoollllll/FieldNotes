"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type PrivateSearchResult = {
  investigations: { id: string; title: string; description: string; updatedAt: string }[];
  sources: { id: string; title: string; description: string; updatedAt: string }[];
  articles: { id: string; title: string; subtitle: string; excerpt: string; status: string; updatedAt: string }[];
  documents: { id: string; sourceId: string; sourceTitle: string; name: string; excerpt: string }[];
};

export default function PrivateSearchPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [result, setResult] = useState<PrivateSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
  }, [authLoading, user, router]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = query.trim();
    if (!next) return;
    setSubmitted(next);
    setLoading(true);
    setError("");
    try {
      setResult(await api<PrivateSearchResult>(`/private/search?q=${encodeURIComponent(next)}`));
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Private search could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  const count = result ? result.investigations.length + result.sources.length + result.articles.length + result.documents.length : 0;
  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="search" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / SEARCH</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE SEARCH</span><h1>Find it<br /><em>in the record.</em></h1></div></section>
        <form className="global-search-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="private-search">Search private workspace</label>
          <input id="private-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Investigations, sources, drafts, document text" />
          <button className="button button-dark" type="submit" disabled={!query.trim() || loading}>{loading ? "Searching…" : "Search"}</button>
        </form>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!submitted && <div className="workspace-empty"><span>⌕</span><div><b>Search your authorized research.</b><p>Private investigations, sources, drafts and extracted document text are included only for your account.</p></div></div>}
        {submitted && result && count === 0 && <div className="workspace-empty"><span>⌕</span><div><b>No private matches for “{submitted}”.</b><p>Try another title, description, or phrase from an indexed document.</p></div></div>}
        {result && count > 0 && <div className="private-search-results">
          {result.investigations.length > 0 && <section><h2>Investigations</h2>{result.investigations.map((item) => <Link key={item.id} className="private-search-row" href={`/studio/investigations/${item.id}`}><b>{item.title}</b><small>{item.description || "Private investigation"}</small></Link>)}</section>}
          {result.sources.length > 0 && <section><h2>Sources</h2>{result.sources.map((item) => <Link key={item.id} className="private-search-row" href="/studio/sources"><b>{item.title}</b><small>{item.description || "Private source"}</small></Link>)}</section>}
          {result.articles.length > 0 && <section><h2>Articles</h2>{result.articles.map((item) => <Link key={item.id} className="private-search-row" href={`/studio/articles/${item.id}`}><b>{item.title}</b><small>{item.status.replaceAll("_", " ")}</small></Link>)}</section>}
          {result.documents.length > 0 && <section><h2>Source documents</h2>{result.documents.map((item) => <Link key={item.id} className="private-search-row" href="/studio/documents"><b>{item.name}</b><small>{item.sourceTitle} · {item.excerpt}</small></Link>)}</section>}
        </div>}
      </main>
    </div>
  );
}
