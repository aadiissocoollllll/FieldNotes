"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

export default function DraftsDashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [drafts, setDrafts] = useState<{ id: string; title: string; status: string; updatedAt: string }[]>([]);
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ articles: typeof drafts }>("/articles").then(({ articles }) => setDrafts(articles.filter((item) => item.status !== "PUBLISHED"))).catch(() => setDrafts([]));
  }, [loading, user, router]);
  return <main className="dashboard-page"><header><span className="eyebrow">DASHBOARD / DRAFTS</span><h1>Draft library</h1></header><section className="dashboard-recent">{drafts.length ? drafts.map((draft) => <Link className="draft-row" href={`/studio/articles/${draft.id}`} key={draft.id}><span className={`status-pill status-${draft.status.toLowerCase()}`}>{draft.status}</span><b>{draft.title}</b><small>{new Date(draft.updatedAt).toLocaleDateString()}</small></Link>) : <div className="workspace-empty"><b>No drafts found</b><p>Create a draft to begin.</p></div>}</section></main>;
}
