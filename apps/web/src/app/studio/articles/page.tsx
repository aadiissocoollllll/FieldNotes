"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Article = { id: string; title: string; status: string; contentType: string; updatedAt: string; publication: { name: string } | null };
const editorialTypes = new Set(["STORY", "ARTICLE", "INVESTIGATION", "INTERVIEW", "ESSAY", "ANALYSIS", "OPINION", "REVIEW", "EXPLAINER"]);

export default function StudioArticlesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("updated");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ articles: Article[] }>("/articles")
      .then(({ articles: items }) => setArticles(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Articles could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const visible = articles.filter((article) =>
    editorialTypes.has(article.contentType) &&
    `${article.title} ${article.contentType}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!status || article.status === status)
  );
  visible.sort((left, right) => sort === "title"
    ? left.title.localeCompare(right.title)
    : sort === "oldest"
      ? left.updatedAt.localeCompare(right.updatedAt)
      : right.updatedAt.localeCompare(left.updatedAt));

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="articles" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / ARTICLES</span><span>{visible.length} ITEMS</span></div>
        <section className="workspace-welcome"><div><span className="eyebrow">DOCUMENT LIBRARY</span><h1>Your writing,<br /><em>from draft to record.</em></h1><p>Search drafts, submissions and published work in one private management view.</p></div><Link className="button button-dark" href="/studio?create=article&amp;contentType=ARTICLE">Create article <span>＋</span></Link></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="workspace-filter-bar">
          <label>Search articles<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title or document type" /></label>
          <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="SUBMITTED">Submitted</option><option value="IN_REVIEW">In review</option><option value="REVISION_REQUESTED">Revision requested</option><option value="APPROVED">Approved</option><option value="SCHEDULED">Scheduled</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
          <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Recently updated</option><option value="oldest">Oldest updated</option><option value="title">Title A–Z</option></select></label>
        </div>
        {loading ? <div className="page-loading">Loading articles…</div> : visible.length === 0 ? <div className="workspace-empty"><span>▤</span><div><b>No articles match this view</b><p>Clear the filters or create a new draft.</p></div></div> : <div className="draft-list">{visible.map((article) => <Link className="draft-row" href={`/studio/articles/${article.id}`} key={article.id}><span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status.replaceAll("_", " ")}</span><b>{article.title}</b><span>{article.publication?.name || "Independent draft"}</span><small>{article.contentType.replaceAll("_", " ")}</small><small>{new Date(article.updatedAt).toLocaleDateString()}</small><span className="row-arrow">↗</span></Link>)}</div>}
      </main>
    </div>
  );
}
