"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { publicationHref } from "@/lib/links";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FollowButton } from "@/components/reader-actions";

type Publication = {
  id: string;
  name: string;
  slug: string;
  description: string;
  kind?: string;
  _count: { articles: number; follows?: number; members?: number };
};
type Pagination = { page: number; total: number; totalPages: number };

const KINDS = ["EDITORIAL", "RESEARCH", "INSTITUTIONAL", "JOURNAL", "MAGAZINE", "GENERAL"] as const;

export default function PublicationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<Publication[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, total: 0, totalPages: 0 });
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editorialPolicy, setEditorialPolicy] = useState("");
  const [kind, setKind] = useState<string>("EDITORIAL");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ publications: Publication[]; pagination: Pagination }>(`/public/publications?page=${page}&pageSize=12`);
      setItems(result.publications);
      setPagination(result.pagination);
      setError("");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Publications are unavailable.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const slugPreview = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setCreateError("");
    try {
      const res = await api<{ publication: { slug: string } }>("/publications", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), description: description.trim(), editorialPolicy: editorialPolicy.trim(), kind })
      });
      setCreateOpen(false);
      router.push(publicationHref(res.publication.slug));
    } catch (problem) {
      setCreateError(problem instanceof ApiError ? problem.message : "Could not create publication.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="public-page">
      <section className="public-page-hero publications-hero">
        <div>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Publications" }]} />
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> INDEPENDENT BY NATURE</span>
          <h1>Many voices.<br /><em>One public record.</em></h1>
          <p>Independent publications bring reporting, research, and original editorial identity into the open. Each publication manages its own contributors, review desk, and RSS feed.</p>
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {user ? (
              <button type="button" className="button button-lime" onClick={() => setCreateOpen(true)}>
                Create publication <span>+</span>
              </button>
            ) : (
              <Link href="/signin?next=/publications" className="button button-lime">
                Sign in to create a publication <span>↗</span>
              </Link>
            )}
            <Link href="/submission-guidelines" className="button button-ghost">Submission guidelines</Link>
          </div>
        </div>
        <div className="publication-hero-mark" aria-hidden="true">TH<span>/</span>TS</div>
      </section>

      <section className="feed-shell">
        <div className="feed-header" style={{ marginBottom: "1.75rem" }}>
          <div>
            <span className="tn-eyebrow">Editorial Homes</span>
            <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "2.1rem", fontWeight: 400, margin: "0.35rem 0 0" }}>
              Publications
            </h2>
          </div>
          <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.75rem", color: "var(--fg-muted)" }}>
            {pagination.total} total
          </span>
        </div>

        {loading ? (
          <div className="publications-grid">
            {[0, 1, 2].map((i) => <div key={i} className="tn-skeleton" style={{ height: 240 }} />)}
          </div>
        ) : error ? (
          <div className="empty-state" role="alert">
            <h3>Publications are unavailable</h3>
            <p>{error}</p>
            <button type="button" className="tn-btn tn-btn-primary" onClick={() => void load()}>Try again</button>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">⌂</span>
            <h3>The first publication is taking shape</h3>
            <p>Independent publications will appear here as they launch.</p>
          </div>
        ) : (
          <>
            <div className="publications-grid">
              {items.map((publication) => (
                <article key={publication.id} className="public-publication-card" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
                    <span className="publication-monogram" style={{ marginBottom: 0 }}>{publication.name.slice(0, 1).toUpperCase()}</span>
                    <FollowButton kind="publications" value={publication.slug} label={publication.name} />
                  </div>
                  <span className="tn-badge" style={{ alignSelf: "flex-start" }}>{(publication.kind || "GENERAL").replaceAll("_", " ")}</span>
                  <h3 style={{ margin: "0.25rem 0 0" }}>
                    <Link href={publicationHref(publication.slug)}>{publication.name}</Link>
                  </h3>
                  <p style={{ margin: 0, flex: 1 }}>{publication.description || "Independent reporting, published with care."}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.75rem", borderTop: "1px solid var(--border)", fontSize: "0.78rem", color: "var(--fg-muted)" }}>
                    <span>{publication._count.articles} docs{typeof publication._count.follows === "number" ? ` · ${publication._count.follows} followers` : ""}</span>
                    <Link href={publicationHref(publication.slug)} style={{ color: "var(--accent-signal)", fontWeight: 500 }}>Visit ↗</Link>
                  </div>
                </article>
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <nav className="pagination" aria-label="Publication pages">
                <button type="button" className="tn-btn tn-btn-sm" onClick={() => setPage((c) => Math.max(1, c - 1))} disabled={page <= 1}>← Previous</button>
                <span>Page {pagination.page} of {pagination.totalPages} · {pagination.total} publications</span>
                <button type="button" className="tn-btn tn-btn-sm" onClick={() => setPage((c) => Math.min(pagination.totalPages, c + 1))} disabled={page >= pagination.totalPages}>Next →</button>
              </nav>
            )}
          </>
        )}
      </section>

      <section className="tn-section-block tn-section-block-subtle">
        <div className="tn-section-inner">
          <div className="tn-section-head">
            <div>
              <span className="tn-eyebrow">DISTINCTION &amp; MASTHEAD</span>
              <h2>Publication vs. Document.</h2>
            </div>
            <p className="tn-section-lead">On THANATOS, a Publication is an independent editorial home; a Document is an authored piece of reporting, analysis, or research.</p>
          </div>
          <div className="tn-prose-columns">
            <p>A <strong>Publication</strong> carries its own masthead, description, editorial policy, contributor roles (Owner, Editor, Contributor), review queue inside the Editorial Desk, and dedicated RSS feed at <code>/publications/[slug]/feed.xml</code>.</p>
            <p>A <strong>Document</strong> retains its own author byline, content type, citations, version history, and correction log—whether published independently under an author&apos;s profile or released inside a Publication.</p>
          </div>
        </div>
      </section>

      {createOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create publication"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}
        >
          <div className="modal-card">
            <button type="button" className="modal-close" aria-label="Close modal" onClick={() => setCreateOpen(false)}>×</button>
            <span className="tn-eyebrow">New Publication</span>
            <h2>Create a publication</h2>
            <p>Launch an independent editorial or scholarly home. You will be assigned the Owner role automatically.</p>
            {createError && <div className="notice notice-error" role="alert">{createError}</div>}
            <form className="modal-form" onSubmit={(event) => void handleCreate(event)}>
              <label>
                Publication name
                <input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Meridian Policy Review" />
              </label>
              {slugPreview && (
                <small style={{ fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
                  URL: /publications/{slugPreview}
                </small>
              )}
              <label>
                Kind
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  {KINDS.map((k) => <option key={k} value={k}>{k.replaceAll("_", " ")}</option>)}
                </select>
              </label>
              <label>
                Description
                <textarea rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Editorial focus and scope" />
              </label>
              <label>
                Editorial policy (optional)
                <textarea rows={3} maxLength={5000} value={editorialPolicy} onChange={(e) => setEditorialPolicy(e.target.value)} placeholder="Verification, attribution, and correction commitments" />
              </label>
              <button type="submit" className="tn-btn tn-btn-primary" disabled={creating || name.trim().length < 2}>
                {creating ? "Creating…" : "Create publication"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
