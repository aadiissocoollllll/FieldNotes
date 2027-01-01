"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

export default function AnalyticsDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [metrics, setMetrics] = useState({ investigations: 0, articles: 0, publications: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { metrics: result } = await api<{ metrics: typeof metrics }>("/dashboard");
      setMetrics(result);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/dashboard/analytics");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Could not load analytics.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin?next=/dashboard/analytics"); return; }
    void load();
  }, [authLoading, user, router, load]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="overview" />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span><Link href="/dashboard">DASHBOARD</Link> / ANALYTICS</span>
          <span className="tn-badge">Private</span>
        </div>
        <section className="workspace-welcome">
          <div>
            <span className="tn-eyebrow">Workspace Metrics</span>
            <h1>Publication analytics.</h1>
            <p>Counts reported directly by the THANATOS API. External traffic tracking and ad-style impressions are intentionally omitted.</p>
          </div>
          <Link className="tn-btn" href="/studio">Return to Studio</Link>
        </section>
        {error && <div className="notice notice-error" role="alert">{error} <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button></div>}
        <div className="metric-row">
          <div className="metric-card"><span>Total documents</span><b>{loading ? "—" : metrics.articles}</b></div>
          <div className="metric-card"><span>Publications</span><b>{loading ? "—" : metrics.publications}</b></div>
          <div className="metric-card"><span>Private investigations</span><b>{loading ? "—" : metrics.investigations}</b></div>
        </div>
      </main>
    </div>
  );
}
