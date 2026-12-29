"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api, apiUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Source = {
  id: string;
  title: string;
  type: string;
  status: string;
  originalUrl: string | null;
  publisher: string | null;
  description: string;
  updatedAt: string;
  investigations: { id: string; title: string }[];
  files: { id: string; originalName: string; mimeType: string; sizeBytes: number; scanState?: string }[];
};

export default function SourcesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [sources, setSources] = useState<Source[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin");
      return;
    }
    api<{ sources: Source[] }>("/investigations/sources")
      .then(({ sources: items }) => setSources(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Sources could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const normalized = query.trim().toLowerCase();
  const visible = sources.filter((source) =>
    `${source.title} ${source.publisher || ""} ${source.description} ${source.type}`.toLowerCase().includes(normalized)
  );

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="sources" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / SOURCES</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> SOURCE LIBRARY</span><h1>Keep the<br /><em>record close.</em></h1><p>Search private source records across your investigations.</p></div><Link className="button button-dark" href="/studio#investigations">Open investigation <span>＋</span></Link></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="workspace-filter-bar"><label>Search sources<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, publisher, type, context" /></label></div>
        {loading ? <div className="page-loading">Loading sources…</div> : visible.length === 0 ? <div className="workspace-empty"><span>⌁</span><div><b>{sources.length ? "No sources match your search." : "The source library is empty."}</b><p>Add sources inside an investigation.</p></div></div> : (
          <div className="source-list">{visible.map((source) => <article className="source-card" key={source.id}>
            <div className="source-card-top"><span className="source-type">{source.type.replaceAll("_", " ")}</span><span className={`status-pill status-${source.status.toLowerCase()}`}>{source.status.replaceAll("_", " ")}</span></div>
            <h3>{source.originalUrl ? <a href={source.originalUrl} target="_blank" rel="noreferrer">{source.title} ↗</a> : source.title}</h3>
            <p>{source.description || source.publisher || "No private context added."}</p>
            <div className="source-investigations">{source.investigations.map((investigation) => <Link key={investigation.id} href={`/studio/investigations/${investigation.id}`}>{investigation.title} ↗</Link>)}</div>
            {source.files.map((file) => file.scanState === "CLEARED" ? <a className="source-file" key={file.id} href={apiUrl(`/files/${file.id}/content`)} target="_blank" rel="noreferrer">↳ {file.originalName} <small>{(file.sizeBytes / 1024).toFixed(0)} KB</small></a> : <span className="source-file source-file-blocked" key={file.id}>↳ {file.originalName} <small>{file.scanState === "UNAVAILABLE" ? "Scanning unavailable" : file.scanState === "REJECTED" ? "Rejected" : file.scanState === "FAILED" ? "Scan failed" : "Scan pending"} · {(file.sizeBytes / 1024).toFixed(0)} KB</small></span>)}
          </article>)}</div>
        )}
      </main>
    </div>
  );
}
