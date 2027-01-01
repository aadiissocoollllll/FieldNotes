"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

export default function PublicationsDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [publications, setPublications] = useState<{ id: string; name: string; slug: string; _count: { articles: number } }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { publications: items } = await api<{ publications: typeof publications }>("/publications");
      setPublications(items);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/dashboard/publications");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Could not load publications.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin?next=/dashboard/publications"); return; }
    void load();
  }, [authLoading, user, router, load]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="publications" />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span><Link href="/dashboard">DASHBOARD</Link> / PUBLICATIONS</span>
          <span className="tn-badge">{publications.length} total</span>
        </div>
        <section className="workspace-welcome">
          <div>
            <span className="tn-eyebrow">Editorial Homes</span>
            <h1>Your publications.</h1>
            <p>Independent mastheads and editorial desks where you hold Owner, Editor, or Contributor access.</p>
          </div>
          <Link className="tn-btn tn-btn-primary" href="/publications">Browse directory ↗</Link>
        </section>
        {error && <div className="notice notice-error" role="alert">{error} <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button></div>}
        {loading ? (
          <div className="tn-skeleton" style={{ height: 180 }} />
        ) : publications.length > 0 ? (
          <div className="publication-list">
            {publications.map((publication) => (
              <Link className="publication-row" href={`/publications/${publication.slug}`} key={publication.id}>
                <span className="publication-monogram">{publication.name.slice(0, 1)}</span>
                <span><b>{publication.name}</b><small>{publication._count.articles} documents</small></span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No publications yet</h3>
            <p>Launch a publication from Studio or the Publications directory.</p>
            <Link className="tn-btn tn-btn-primary" href="/studio">Open Studio</Link>
          </div>
        )}
      </main>
    </div>
  );
}
