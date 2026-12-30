"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api, apiUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type DocumentFile = {
  id: string;
  sourceId: string;
  sourceTitle: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  scanState?: string;
  extractionStatus: string;
  extractionError: string;
  investigation: { id: string; title: string } | null;
};

type Source = {
  id: string;
  title: string;
  files: Omit<DocumentFile, "sourceId" | "sourceTitle" | "investigation">[];
  investigations: { id: string; title: string }[];
};

export default function DocumentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [query, setQuery] = useState("");
  const [selectedSource, setSelectedSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewId, setPreviewId] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDocuments = useCallback(async () => {
    const result = await api<{ sources: Source[] }>("/investigations/sources");
    setSources(result.sources);
    setDocuments(result.sources.flatMap((source) => source.files.map((file) => ({
      ...file,
      sourceId: source.id,
      sourceTitle: source.title,
      investigation: source.investigations[0] || null
    }))));
    setSelectedSource((current) => current && result.sources.some((source) => source.id === current)
      ? current
      : result.sources[0]?.id || "");
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    loadDocuments()
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Documents could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router, loadDocuments]);

  async function uploadDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const file = new FormData(formElement).get("file");
    if (!selectedSource || !(file instanceof File)) return;
    setUploading(true);
    setError("");
    setNotice("");
    const form = new FormData();
    form.append("file", file);
    try {
      await api(`/files/${selectedSource}`, { method: "POST", body: form });
      await loadDocuments();
      formElement.reset();
      setNotice("Evidence uploaded. Text extraction starts after the security scan clears.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The evidence file could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  async function deleteDocument(document: DocumentFile) {
    if (!window.confirm(`Delete "${document.originalName}"? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await api(`/files/${document.id}`, { method: "DELETE" });
      await loadDocuments();
      setNotice("Evidence file deleted.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The evidence file could not be deleted.");
    }
  }

  async function previewDocument(document: DocumentFile) {
    if (previewId === document.id) {
      setPreviewId("");
      return;
    }
    setPreviewId(document.id);
    setPreviewText("");
    setPreviewError("");
    setPreviewLoading(true);
    try {
      const result = await api<{ status: string; text: string; error: string }>(`/files/${document.id}/extracted-text`);
      setPreviewText(result.text);
      setPreviewError(result.error);
    } catch (problem) {
      setPreviewError(problem instanceof ApiError ? problem.message : "Extracted text could not be loaded.");
    } finally {
      setPreviewLoading(false);
    }
  }

  const visible = documents.filter((document) =>
    `${document.originalName} ${document.mimeType} ${document.sourceTitle} ${document.investigation?.title || ""}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="documents" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / DOCUMENTS</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE DOCUMENTS</span><h1>Files tied<br /><em>to the record.</em></h1><p>Find uploaded source documents across authorized investigations.</p></div></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {notice && <div className="notice notice-success" role="status">{notice}</div>}
        {sources.length > 0 && <form className="document-upload-form modal-form" onSubmit={uploadDocument}>
          <label>Attach evidence to<select value={selectedSource} onChange={(event) => setSelectedSource(event.target.value)} required>
            {sources.map((source) => <option key={source.id} value={source.id}>{source.title}</option>)}
          </select></label>
          <label>Choose a private file<input name="file" type="file" accept=".pdf,.docx,.pptx,.xlsx,.odt,.odp,.ods,.rtf,.csv,.md,.html,.epub,.txt,.jpg,.jpeg,.png,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.oasis.opendocument.text,application/vnd.oasis.opendocument.presentation,application/vnd.oasis.opendocument.spreadsheet,application/rtf,application/epub+zip,text/plain,text/csv,text/markdown,text/html,image/jpeg,image/png,image/webp" required /></label>
          <button className="button button-dark button-small" disabled={uploading || loading}>{uploading ? "Uploading…" : "Upload private evidence"} <span>↗</span></button>
          <p>PDF, Word, PowerPoint, Excel, OpenDocument, RTF, CSV, Markdown, HTML and EPUB text is indexed privately after security scanning. Images remain downloadable but are not OCR-indexed.</p>
        </form>}
        {!loading && sources.length === 0 && <div className="workspace-empty"><span>＋</span><div><b>Create or join an investigation first.</b><p>Evidence is attached to a source so its access rules stay clear.</p><Link href="/studio/investigations">Open investigations ↗</Link></div></div>}
        <div className="workspace-filter-bar"><label>Search documents<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filename, type, investigation" /></label><button className="button button-outline button-small" type="button" onClick={() => void loadDocuments()}>Refresh status</button></div>
        {loading ? <div className="page-loading">Loading documents…</div> : sources.length === 0 ? null : visible.length === 0 ? <div className="workspace-empty"><span>▤</span><div><b>No private documents match.</b><p>Upload evidence to a source above or change your search.</p></div></div> : <div className="document-list">{visible.map((document) => <article className="document-row" key={document.id}>
          <span className="document-icon">↳</span><div><h3>{document.originalName}</h3><small>{document.mimeType} · {(document.sizeBytes / 1024).toFixed(0)} KB · {new Date(document.createdAt).toLocaleDateString()}</small><span>{document.sourceTitle}{document.investigation ? ` · ${document.investigation.title}` : ""}</span>{document.investigation && <Link href={`/studio/investigations/${document.investigation.id}`}>{document.investigation.title} ↗</Link>}<small>Text extraction: {document.extractionStatus.replaceAll("_", " ").toLowerCase()}{document.extractionError ? ` — ${document.extractionError}` : ""}</small>{previewId === document.id && <div className="document-preview">{previewLoading ? <p>Loading extracted text…</p> : previewError ? <p role="alert">{previewError}</p> : <pre>{previewText || "No text was extracted."}</pre>}</div>}</div>
          {document.scanState === "CLEARED" ? <a className="button button-outline button-small" href={apiUrl(`/files/${document.id}/content`)} target="_blank" rel="noreferrer">Download</a> : <span className="status-pill">{document.scanState === "UNAVAILABLE" ? "Scanning unavailable" : document.scanState === "REJECTED" ? "Rejected" : document.scanState === "FAILED" ? "Scan failed" : "Scan pending"}</span>}
          {["READY", "PARTIAL"].includes(document.extractionStatus) && <button className="button button-outline button-small" type="button" onClick={() => void previewDocument(document)}>{previewId === document.id ? "Hide text" : "View text"}</button>}
          <button className="text-button" type="button" onClick={() => void deleteDocument(document)}>Delete</button>
        </article>)}</div>}
      </main>
    </div>
  );
}
