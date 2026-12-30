"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [metrics, setMetrics] = useState({ investigations: 0, articles: 0, publications: 0 });
  const [recent, setRecent] = useState<{ id: string; title: string; status: string; updatedAt: string }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ metrics: typeof metrics; recentArticles: typeof recent }>("/dashboard")
      .then((result) => { setMetrics(result.metrics); setRecent(result.recentArticles); })
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Dashboard could not be loaded."));
  }, [loading, user, router]);
  return (
    <main className="dashboard-page">
      <header><span className="eyebrow">DASHBOARD</span><h1>Publishing overview</h1></header>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <div className="metric-row">
        <div className="metric-card"><span>Investigations</span><b>{metrics.investigations}</b></div>
        <div className="metric-card"><span>Articles</span><b>{metrics.articles}</b></div>
        <div className="metric-card"><span>Publications</span><b>{metrics.publications}</b></div>
      </div>
      <section className="dashboard-recent"><div className="workspace-section-heading"><div><span className="eyebrow">RECENT WORK</span><h2>Drafts and publications</h2></div><Link className="button button-dark button-small" href="/write">New work</Link></div>{recent.length ? recent.map((article) => <Link className="draft-row" href={`/studio/articles/${article.id}`} key={article.id}><span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status}</span><b>{article.title}</b><small>{new Date(article.updatedAt).toLocaleDateString()}</small></Link>) : <div className="workspace-empty"><b>No work yet</b><p>Create your first draft from the dashboard.</p></div>}</section>
      <nav className="dashboard-links"><Link href="/dashboard/drafts">Drafts</Link><Link href="/dashboard/publications">Publications</Link><Link href="/dashboard/analytics">Analytics</Link></nav>
    </main>
  );
}
