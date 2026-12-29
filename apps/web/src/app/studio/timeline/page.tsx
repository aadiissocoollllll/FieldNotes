"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type TimelineEntry = { id: string; title: string; description: string; occurredAt: string; datePrecision: string; investigation: { id: string; title: string } };

export default function TimelinePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ entries: TimelineEntry[] }>("/investigations/timeline")
      .then(({ entries: items }) => setEntries(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Timeline could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="timeline" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / TIMELINE</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> CHRONOLOGICAL RECORD</span><h1>Place events<br /><em>in sequence.</em></h1><p>Review dated developments across authorized investigations.</p></div></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? <div className="page-loading">Loading timeline…</div> : entries.length === 0 ? <div className="workspace-empty"><span>◷</span><div><b>No timeline events yet.</b><p>Add dated events inside an investigation.</p></div></div> : <div className="timeline-list">{entries.map((entry) => <article className="timeline-entry" key={entry.id}><time>{new Date(entry.occurredAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time><span /><div><h3>{entry.title}</h3><p>{entry.description}</p><Link className="text-button" href={`/studio/investigations/${entry.investigation.id}`}>{entry.investigation.title} · {entry.datePrecision.toLowerCase()} ↗</Link></div></article>)}</div>}
      </main>
    </div>
  );
}
