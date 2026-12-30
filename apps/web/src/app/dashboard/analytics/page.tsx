"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

export default function AnalyticsDashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [metrics, setMetrics] = useState({ investigations: 0, articles: 0, publications: 0 });
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ metrics: typeof metrics }>("/dashboard").then(({ metrics: result }) => setMetrics(result)).catch(() => undefined);
  }, [loading, user, router]);
  return <main className="dashboard-page"><header><span className="eyebrow">DASHBOARD / ANALYTICS</span><h1>Publication analytics</h1></header><div className="metric-row"><div className="metric-card"><span>Published works</span><b>{metrics.articles}</b></div><div className="metric-card"><span>Publications</span><b>{metrics.publications}</b></div><div className="metric-card"><span>Private investigations</span><b>{metrics.investigations}</b></div></div></main>;
}
