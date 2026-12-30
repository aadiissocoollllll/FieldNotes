"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ bookmarks: Bookmark[] }>("/reader/bookmarks")
      .then(({ bookmarks: items }) => setBookmarks(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Saved articles could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  async function remove(articleId: string) {
    await api(`/articles/${articleId}/bookmark`, { method: "DELETE" });
    setBookmarks((items) => items.filter((item) => item.id !== articleId));
  }

  return (
    <div className="reader-library-page">
      <header className="reader-library-header"><span className="eyebrow"><span className="eyebrow-line" /> YOUR READING LIST</span><h1>Saved<br /><em>for later.</em></h1></header>
      <main className="reader-library-list">
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? <div className="page-loading">Loading saved articles…</div> : bookmarks.length === 0 ? <div className="empty-state"><span className="empty-icon">＋</span><h3>No saved articles yet</h3><p>Save published work and it will stay here.</p><Link className="button button-dark" href="/discover">Explore reporting</Link></div> : bookmarks.map((article) => <article className="reader-library-row" key={article.id}><time>{new Date(article.publishedAt).toLocaleDateString()}</time><div><h2><Link href={article.publication ? `/article/${article.publication.slug}/${article.slug}` : `/articles/${article.slug}`}>{article.title}</Link></h2><p>{article.subtitle || article.excerpt}</p><small>By <Link href={`/authors/${article.author.username}`}>{article.author.name}</Link>{article.publication && <> · <Link href={`/publications/${article.publication.slug}`}>{article.publication.name}</Link></>}</small></div><button type="button" className="text-button" onClick={() => void remove(article.id)}>Remove</button></article>)}
      </main>
    </div>
  );
}

export default BookmarksPage;
