"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

export default function DraftsDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [drafts, setDrafts] = useState<{ id: string; title: string; status: string; updatedAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { articles } = await api<{ articles: typeof drafts }>("/articles");
      setDrafts(articles.filter((item) => item.status !== "PUBLISHED"));
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/dashboard/drafts");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Could not load drafts.");
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin?next=/dashboard/drafts"); return; }
    void load();
  }, [authLoading, user, router, load]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="documents" />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span><Link href="/dashboard">DASHBOARD</Link> / DRAFTS</span>
          <span className="tn-badge">Private</span>
        </div>
        <section className="workspace-welcome">
          <div>
            <span className="tn-eyebrow">Draft Library</span>
            <h1>Drafts in progress.</h1>
            <p>All unpublished documents across your studio, including drafts, submissions, and revisions.</p>
          </div>
          <Link className="tn-btn tn-btn-primary" href="/studio#articles">New draft ＋</Link>
        </section>
        {error && <div className="notice notice-error" role="alert">{error} <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button></div>}
        {loading ? (
          <div className="tn-skeleton" style={{ height: 180 }} />
        ) : drafts.length > 0 ? (
          <div className="draft-list">
            {drafts.map((draft) => (
              <Link className="draft-row" href={`/studio/articles/${draft.id}`} key={draft.id}>
                <span className={`status-pill status-${draft.status.toLowerCase()}`}>{draft.status.replaceAll("_", " ")}</span>
                <b>{draft.title}</b>
                <small>{new Date(draft.updatedAt).toLocaleDateString()}</small>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No drafts found</h3>
            <p>Start a document from any editorial or research template in Studio.</p>
            <Link className="tn-btn tn-btn-primary" href="/studio">Browse templates</Link>
          </div>
        )}
      </main>
    </div>
  );
}
