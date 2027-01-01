"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [metrics, setMetrics] = useState({ investigations: 0, articles: 0, publications: 0 });
  const [recent, setRecent] = useState<{ id: string; title: string; status: string; updatedAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ metrics: typeof metrics; recentArticles: typeof recent }>("/dashboard");
      setMetrics(result.metrics);
      setRecent(result.recentArticles);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/dashboard");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Dashboard could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin?next=/dashboard");
      return;
    }
    void load();
  }, [authLoading, user, router, load]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="overview" />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span><Link href="/studio">RESEARCH STUDIO</Link> / DASHBOARD</span>
          <span className="tn-badge">Private</span>
        </div>
        <section className="workspace-welcome">
          <div>
            <span className="tn-eyebrow">Overview</span>
            <h1>Publishing overview.</h1>
            <p>Track your private investigations, active drafts, and publications from one workspace summary.</p>
          </div>
          <Link className="tn-btn tn-btn-primary" href="/studio">Open Studio →</Link>
        </section>

        {error && (
          <div className="notice notice-error" role="alert" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
            <span>{error}</span>
            <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button>
          </div>
        )}

        <div className="metric-row">
          <div className="metric-card"><span>Investigations</span><b>{loading ? "—" : metrics.investigations}</b></div>
          <div className="metric-card"><span>Documents</span><b>{loading ? "—" : metrics.articles}</b></div>
          <div className="metric-card"><span>Publications</span><b>{loading ? "—" : metrics.publications}</b></div>
        </div>

        <section className="workspace-section">
          <div className="workspace-section-heading">
            <div>
              <span className="tn-eyebrow">Recent Work</span>
              <h2>Drafts and publications</h2>
            </div>
            <Link className="tn-btn tn-btn-sm" href="/studio#articles">New from template ＋</Link>
          </div>
          {loading ? (
            <div className="tn-skeleton" style={{ height: 180 }} />
          ) : recent.length > 0 ? (
            <div className="draft-list">
              {recent.map((article) => (
                <Link className="draft-row" href={`/studio/articles/${article.id}`} key={article.id}>
                  <span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status.replaceAll("_", " ")}</span>
                  <b>{article.title}</b>
                  <small>{new Date(article.updatedAt).toLocaleDateString()}</small>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No work yet</h3>
              <p>Choose an editorial or research template in Studio to create your first draft.</p>
              <Link className="tn-btn tn-btn-primary" href="/studio">Open templates</Link>
            </div>
          )}
        </section>

        <nav className="t-crosslinks-list" aria-label="Dashboard sections" style={{ marginTop: "2rem" }}>
          <Link href="/dashboard/drafts">Draft library</Link>
          <Link href="/dashboard/publications">Publications</Link>
          <Link href="/dashboard/analytics">Analytics</Link>
          <Link href="/editorial-desk">Editorial desk</Link>
        </nav>
      </main>
    </div>
  );
}
