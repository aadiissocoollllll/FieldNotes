"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, api, apiUrl } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Reference = { id: string; title: string; authors: string; year: number | null; publication: string; doi: string; url: string; createdAt: string };

export default function ReferenceLibraryPage() {
  const [references, setReferences] = useState<Reference[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ references: Reference[] }>(`/references${query ? `?q=${encodeURIComponent(query)}` : ""}`);
      setReferences(result.references);
      setError("");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "References could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { void load(); }, [load]);

  async function createReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    try {
      await api("/references", {
        method: "POST",
        body: JSON.stringify({
          title: form.get("title"),
          authors: form.get("authors"),
          year: form.get("year") ? Number(form.get("year")) : undefined,
          publication: form.get("publication"),
          doi: form.get("doi"),
          url: form.get("url")
        })
      });
      event.currentTarget.reset();
      setNotice("Reference saved to your library.");
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Reference could not be saved.");
    } finally {
      setBusy(false);
    }

  }

  async function importBibTeX(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await api<{ imported: number }>("/references/import/bibtex", {
        method: "POST",
        body: JSON.stringify({ bibtex: form.get("bibtex") })
      });
      setNotice(`${result.imported} reference${result.imported === 1 ? "" : "s"} imported.`);
      event.currentTarget.reset();
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "BibTeX could not be imported.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="documents" />
      <main className="workspace-main reference-library">
        <div className="workspace-topline"><span>RESEARCH WORKSPACE <b>/</b> REFERENCES</span><span>PRIVATE <i /></span></div>
        <section className="reference-library-heading"><div><span className="eyebrow">REFERENCE MANAGEMENT</span><h1>Build a library<br /><em>you can trust.</em></h1><p>Organize scholarly metadata, track citation usage, and export interoperable reference records.</p></div><label>Search references<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, author or DOI" /></label></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {notice && <div className="notice notice-success" role="status">{notice}</div>}
        <section className="reference-entry">
          <div><span className="eyebrow">ADD A RECORD</span><h2>Manual reference</h2><p>Enter the metadata you have verified. A DOI is optional and is never fabricated.</p></div>
          <form className="reference-entry-form" onSubmit={createReference}>
            <label>Title<input name="title" required maxLength={500} /></label>
            <label>Authors<input name="authors" maxLength={1000} placeholder="Family, Given; Family, Given" /></label>
            <label>Year<input name="year" type="number" min="0" max="2200" /></label>
            <label>Journal or publication<input name="publication" maxLength={300} /></label>
            <label>DOI<input name="doi" maxLength={300} placeholder="10.xxxx/example" /></label>
            <label>URL<input name="url" type="url" maxLength={2048} /></label>
            <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Add reference"} <span>＋</span></button>
          </form>
        </section>
        <section className="reference-entry">
          <div><span className="eyebrow">BIBTEX IMPORT</span><h2>Bring an existing library</h2><p>Import metadata from Zotero, Paperpile, Overleaf exports, or another BibTeX-compatible tool.</p></div>
          <form className="reference-entry-form" onSubmit={importBibTeX}><label>BibTeX records<textarea name="bibtex" required minLength={20} rows={12} placeholder="@article{key,...}" /></label><button className="button button-outline" disabled={busy}>{busy ? "Importing…" : "Import BibTeX"} <span>↗</span></button></form>
        </section>
        <section className="reference-results">
          <div className="reference-results-heading"><span className="eyebrow">YOUR LIBRARY</span><h2>{loading ? "Loading…" : `${references.length} reference${references.length === 1 ? "" : "s"}`}</h2><a className="button button-outline button-small" href={apiUrl("/references/export/bibtex")}>Export BibTeX <span>↓</span></a></div>
          {references.length === 0 && !loading ? <div className="workspace-empty"><span>⌁</span><div><b>Your reference library is ready.</b><p>Add a record manually or import a BibTeX file.</p></div></div> : <div className="reference-table">{references.map((reference) => <article key={reference.id}><span className="reference-number">REF</span><div><h3>{reference.title}</h3><p>{reference.authors || "No author recorded"}{reference.year ? ` · ${reference.year}` : ""}{reference.publication ? ` · ${reference.publication}` : ""}</p>{reference.doi && <code>{reference.doi}</code>}</div>{reference.url && <a href={reference.url} target="_blank" rel="noreferrer">Open source ↗</a>}</article>)}</div>}
        </section>
      </main>
    </div>
  );
}
