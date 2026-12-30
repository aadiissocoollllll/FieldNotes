"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Investigation = { id: string; title: string; description: string; status: string; updatedAt: string; _count?: { sourceLinks: number; notes: number } };

export default function StudioInvestigationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ investigations: Investigation[] }>("/investigations")
      .then(({ investigations: items }) => setInvestigations(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Investigations could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);
  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="investigations" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / INVESTIGATIONS</span><span>PRIVATE</span></div>
        <section className="workspace-welcome"><div><span className="eyebrow">PRIVATE RECORD</span><h1>Investigations</h1><p>Sources, notes and timeline records stay separated from public publication.</p></div><Link className="button button-dark" href="/studio">Create investigation <span>＋</span></Link></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? <div className="page-loading">Loading investigations…</div> : investigations.length === 0 ? <div className="workspace-empty"><span>⌕</span><div><b>No investigations yet</b><p>Create one from the research studio overview.</p></div></div> : <div className="investigation-list">{investigations.map((investigation) => <Link className="investigation-row" href={`/studio/investigations/${investigation.id}`} key={investigation.id}><span className="investigation-glyph">⌕</span><span className="investigation-name"><b>{investigation.title}</b><small>{investigation.description || "Private investigation"} · Updated {new Date(investigation.updatedAt).toLocaleDateString()}</small></span><span className="investigation-count">{investigation._count?.sourceLinks ?? 0} sources · {investigation._count?.notes ?? 0} notes</span><span className="row-arrow">↗</span></Link>)}</div>}
      </main>
    </div>
  );
}
