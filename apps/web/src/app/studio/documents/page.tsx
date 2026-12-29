"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api, apiUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type DocumentFile = {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  scanState?: string;
  investigation: { id: string; title: string };
};

export default function DocumentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ sources: { files: { id: string; originalName: string; mimeType: string; sizeBytes: number; createdAt: string; scanState?: string }[]; investigations: { id: string; title: string }[] }[] }>("/investigations/sources")
      .then(({ sources }) => setDocuments(sources.flatMap((source) => source.files.map((file) => ({
        ...file,
        investigation: source.investigations[0] || { id: "", title: "Unassigned investigation" }
      })))))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Documents could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const visible = documents.filter((document) =>
    `${document.originalName} ${document.mimeType} ${document.investigation.title}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="documents" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / DOCUMENTS</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE DOCUMENTS</span><h1>Files tied<br /><em>to the record.</em></h1><p>Find uploaded source documents across authorized investigations.</p></div></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="workspace-filter-bar"><label>Search documents<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filename, type, investigation" /></label></div>
        {loading ? <div className="page-loading">Loading documents…</div> : visible.length === 0 ? <div className="workspace-empty"><span>▤</span><div><b>No private documents match.</b><p>Upload files through a source in an investigation.</p></div></div> : <div className="document-list">{visible.map((document) => <article className="document-row" key={document.id}>
          <span className="document-icon">↳</span><div><h3>{document.originalName}</h3><small>{document.mimeType} · {(document.sizeBytes / 1024).toFixed(0)} KB · {new Date(document.createdAt).toLocaleDateString()}</small><Link href={`/studio/investigations/${document.investigation.id}`}>{document.investigation.title} ↗</Link></div>
          {document.scanState === "CLEARED" ? <a className="button button-outline button-small" href={apiUrl(`/files/${document.id}/content`)} target="_blank" rel="noreferrer">Download</a> : <span className="status-pill">{document.scanState === "UNAVAILABLE" ? "Scanning unavailable" : document.scanState === "REJECTED" ? "Rejected" : document.scanState === "FAILED" ? "Scan failed" : "Scan pending"}</span>}
        </article>)}</div>}
      </main>
    </div>
  );
}
