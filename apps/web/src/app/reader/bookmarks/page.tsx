"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { articleHref, authorHref, publicationHref } from "@/lib/links";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Bookmark = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  publishedAt: string;
  bookmarkedAt: string;
  author: { name: string; username: string };
  publication: { name: string; slug: string } | null;
};

export function BookmarksPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { bookmarks: items } = await api<{ bookmarks: Bookmark[] }>("/reader/bookmarks");
      setBookmarks(items);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/bookmarks");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Saved articles could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin?next=/bookmarks"); return; }
    void load();
  }, [authLoading, user, router, load]);

  async function remove(articleId: string) {
    setBusyId(articleId);
    setError("");
    const previous = bookmarks;
    setBookmarks((items) => items.filter((item) => item.id !== articleId));
    try {
      await api(`/articles/${articleId}/bookmark`, { method: "DELETE" });
    } catch (problem) {
      setBookmarks(previous);
      setError(problem instanceof ApiError ? problem.message : "Could not remove bookmark. Please try again.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="bookmarks" />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span><Link href="/studio">WORKSPACE</Link> / SAVED LIST</span>
          <span className="tn-badge">{bookmarks.length} saved</span>
        </div>
        <section className="workspace-welcome">
          <div>
            <span className="tn-eyebrow">Reading List</span>
            <h1>Saved for later.</h1>
            <p>Articles, research papers, and reports bookmarked from the public record.</p>
          </div>
          <Link className="tn-btn" href="/discover">Explore Discover ↗</Link>
        </section>

        {error && (
          <div className="notice notice-error" role="alert" style={{ marginBottom: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{error}</span>
            <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="tn-skeleton" style={{ height: 180 }} />
        ) : bookmarks.length === 0 ? (
          <div className="empty-state">
            <h3>No saved articles yet</h3>
            <p>Bookmark any published document while browsing to keep it here for reference.</p>
            <Link className="tn-btn tn-btn-primary" href="/discover">Explore reporting</Link>
          </div>
        ) : (
          <div className="reader-library-list">
            {bookmarks.map((article) => (
              <article className="reader-library-row" key={article.id}>
                <time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString()}</time>
                <div style={{ minWidth: 0 }}>
                  <h2><Link href={articleHref(article)}>{article.title}</Link></h2>
                  <p>{article.subtitle || article.excerpt}</p>
                  <small>
                    By <Link href={authorHref(article.author.username)}>{article.author.name}</Link>
                    {article.publication && (
                      <> · <Link href={publicationHref(article.publication.slug)}>{article.publication.name}</Link></>
                    )}
                  </small>
                </div>
                <button
                  type="button"
                  className="tn-btn tn-btn-sm tn-btn-ghost"
                  disabled={busyId === article.id}
                  onClick={() => void remove(article.id)}
                >
                  {busyId === article.id ? "Removing…" : "Remove"}
                </button>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default BookmarksPage;
