"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export type StudioCollectionConfig = {
  contentType: string;
  title: string;
  description: string;
};

type Article = {
  id: string;
  slug: string;
  title: string;
  status: string;
  contentType: string;
  updatedAt: string;
  publication: { name: string; slug?: string } | null;
};

export function StudioCollection({ collection, config }: { collection: string; config: StudioCollectionConfig }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("updated");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/signin?next=${encodeURIComponent(`/studio/${collection}`)}`);
      return;
    }
    api<{ articles: Article[] }>(`/articles?contentType=${encodeURIComponent(config.contentType)}`)
      .then(({ articles: results }) => setArticles(results))
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : `${config.title} could not be loaded.`))
      .finally(() => setLoading(false));
  }, [authLoading, collection, config.contentType, config.title, router, user]);

  const visible = useMemo(() => articles
    .filter((article) => (
      `${article.title} ${article.contentType}`.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!status || article.status === status)
    ))
    .sort((left, right) => sort === "title"
      ? left.title.localeCompare(right.title)
      : sort === "oldest"
        ? left.updatedAt.localeCompare(right.updatedAt)
        : right.updatedAt.localeCompare(left.updatedAt)), [articles, query, sort, status]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active={collection} />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / {config.title.toUpperCase()}</span><span>{visible.length} ITEMS</span></div>
        <section className="workspace-welcome">
          <div><span className="eyebrow">DOCUMENT LIBRARY</span><h1>{config.title}<br /><em>in your workspace.</em></h1><p>{config.description}</p></div>
          <Link className="button button-dark" href={`/studio?create=article&contentType=${config.contentType}`}>Create {config.title.replace(/s$/, "")} <span>＋</span></Link>
        </section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="workspace-filter-bar">
          <label>Search {config.title.toLowerCase()}<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title" /></label>
          <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="SUBMITTED">Submitted</option><option value="IN_REVIEW">In review</option><option value="REVISION_REQUESTED">Revision requested</option><option value="APPROVED">Approved</option><option value="SCHEDULED">Scheduled</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
          <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Recently updated</option><option value="oldest">Oldest updated</option><option value="title">Title A–Z</option></select></label>
        </div>
        {loading ? <div className="page-loading">Loading {config.title.toLowerCase()}…</div> : visible.length === 0
          ? <div className="workspace-empty"><span>▤</span><div><b>{articles.length ? "No documents match this view." : `No ${config.title.toLowerCase()} yet.`}</b><p>{articles.length ? "Change the search or status filter." : "Create a draft to start building this collection."}</p></div></div>
          : <div className="draft-list">{visible.map((article) => <article className="draft-row" key={article.id}>
            <span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status.replaceAll("_", " ")}</span>
            <Link href={`/studio/articles/${article.id}`}><b>{article.title}</b></Link>
            <span>{article.publication?.name || "Independent draft"}</span>
            <small>{new Date(article.updatedAt).toLocaleDateString()}</small>
            {article.status === "PUBLISHED" && <Link className="row-arrow" href={article.publication?.slug ? `/article/${article.publication.slug}/${article.slug}` : `/articles/${article.slug}`} aria-label={`Read ${article.title}`}>↗</Link>}
          </article>)}</div>}
      </main>
    </div>
  );
}
