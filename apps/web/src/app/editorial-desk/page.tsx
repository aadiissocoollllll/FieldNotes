"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { articleHref } from "@/lib/links";
import { publicArticleBody } from "@/lib/media";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type DeskSubmission = {
  id: string;
  status: string;
  message: string;
  submittedAt: string;
  assignedEditorId: string | null;
  publication: {
    id: string;
    name: string;
    slug: string;
    editors?: { id: string; name: string; username: string; role: string }[];
  };
  article: {
    id: string;
    slug: string;
    contentType: string;
    status: string;
    title: string;
    subtitle: string;
    excerpt: string;
    body: string;
    author: { name: string; username?: string };
  };
  comments: { id: string; content: string; createdAt: string; author: { name: string } }[];
};

const STATUS_FILTERS = ["", "SUBMITTED", "IN_REVIEW", "REVISION_REQUESTED", "APPROVED", "REJECTED", "PUBLISHED"] as const;

export default function EditorialDeskPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [submissions, setSubmissions] = useState<DeskSubmission[]>([]);
  const [activeId, setActiveId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [comment, setComment] = useState("");
  const [selectedEditor, setSelectedEditor] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());
    try {
      const data = await api<{ submissions: DeskSubmission[] }>(`/editorial/submissions?${params}`);
      setSubmissions(data.submissions);
      setActiveId((curr) => (curr && data.submissions.some((s) => s.id === curr) ? curr : data.submissions[0]?.id || ""));
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace("/signin?next=/editorial-desk");
      } else {
        setError(problem instanceof ApiError ? problem.message : "Editorial queue could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin?next=/editorial-desk");
      return;
    }
    void load();
  }, [authLoading, user, router, load]);

  const active = submissions.find((s) => s.id === activeId) || null;

  async function decide(nextStatus: "IN_REVIEW" | "REVISION_REQUESTED" | "APPROVED" | "REJECTED" | "REOPENED") {
    if (!active) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/editorial/submissions/${active.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus, comment: comment.trim() || undefined })
      });
      setComment("");
      setNotice(`Submission moved to ${nextStatus.replaceAll("_", " ")}.`);
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not update submission.");
    } finally {
      setBusy(false);
    }
  }

  async function assignEditor() {
    if (!active || !selectedEditor) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/editorial/submissions/${active.id}/assign`, {
        method: "POST",
        body: JSON.stringify({ reviewerId: selectedEditor })
      });
      setNotice("Editor assigned to submission.");
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not assign editor.");
    } finally {
      setBusy(false);
    }
  }

  async function publishArticle() {
    if (!active) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await api<{ article: { slug: string; contentType: string; publication: { slug: string } | null } }>(`/articles/${active.article.id}/publish`, {
        method: "POST"
      });
      const href = articleHref(res.article);
      setNotice(`Published! Live at ${href}`);
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not publish article.");
    } finally {
      setBusy(false);
    }
  }

  if (authLoading) return <div className="page-loading">Loading editorial desk…</div>;

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="editorial" editorial />
      <main className="workspace-main">
        <div className="workspace-topline">
          <span>THANATOS <b>/</b> EDITORIAL DESK</span>
          <span>AUTHORIZED REVIEWERS ONLY</span>
        </div>

        <div className="workspace-welcome" style={{ marginTop: "2rem" }}>
          <div>
            <span className="tn-eyebrow">Editorial Queue</span>
            <h1>Editorial desk</h1>
            <p>Review submitted manuscripts, assign editors, leave review notes, approve, reject, reopen, and publish.</p>
          </div>
          <Link href="/publications" className="tn-btn">Publications</Link>
        </div>

        <div className="desk-filters">
          <label>
            Search
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by title…" />
          </label>
          <label>
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {STATUS_FILTERS.map((s) => (
                <option key={s || "ALL"} value={s}>{s ? s.replaceAll("_", " ") : "All statuses"}</option>
              ))}
            </select>
          </label>
          <button type="button" className="tn-btn" onClick={() => void load()}>Refresh</button>
        </div>

        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {notice && <div className="notice notice-success" role="status">{notice}</div>}

        {loading ? (
          <div className="tn-skeleton" style={{ height: 320 }} />
        ) : submissions.length === 0 ? (
          <div className="empty-state">
            <h3>No submissions in queue</h3>
            <p>Submissions sent to publications where you hold an Owner or Editor role will appear here.</p>
          </div>
        ) : (
          <div className="desk-layout">
            <div className="desk-queue-list" role="list" aria-label="Submissions queue">
              {submissions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === activeId ? "desk-queue-item active" : "desk-queue-item"}
                  onClick={() => setActiveId(item.id)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status.replaceAll("_", " ")}</span>
                    <small style={{ fontFamily: "var(--font-technical)", fontSize: "0.65rem", color: "var(--fg-muted)" }}>
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </small>
                  </div>
                  <strong style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.1rem", fontWeight: 400 }}>
                    {item.article.title}
                  </strong>
                  <small style={{ color: "var(--fg-muted)", fontSize: "0.78rem" }}>
                    {item.article.author.name} · {item.publication.name}
                  </small>
                </button>
              ))}
            </div>

            {active && (
              <section className="desk-detail-panel" aria-label="Submission review">
                <div>
                  <span className={`status-pill status-${active.status.toLowerCase()}`}>{active.status.replaceAll("_", " ")}</span>
                  <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.85rem", fontWeight: 400, margin: "0.5rem 0 0.35rem" }}>
                    {active.article.title}
                  </h2>
                  {active.article.subtitle && <p style={{ margin: 0, color: "var(--fg-soft)" }}>{active.article.subtitle}</p>}
                  <p style={{ margin: "0.5rem 0 0", fontSize: "0.82rem", color: "var(--fg-muted)", fontFamily: "var(--font-technical)" }}>
                    By {active.article.author.name} · {active.publication.name} · {active.article.contentType.replaceAll("_", " ")}
                  </p>
                </div>

                {active.message && (
                  <div style={{ padding: "0.85rem", borderLeft: "2px solid var(--accent-signal)", background: "var(--bg-subtle)", fontSize: "0.875rem" }}>
                    <strong style={{ fontFamily: "var(--font-technical)", fontSize: "0.65rem", textTransform: "uppercase", display: "block", marginBottom: "0.25rem" }}>
                      Author submission note
                    </strong>
                    {active.message}
                  </div>
                )}

                {active.publication.editors && active.publication.editors.length > 0 && (
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <select
                      aria-label="Assign editor"
                      value={selectedEditor || active.assignedEditorId || ""}
                      onChange={(e) => setSelectedEditor(e.target.value)}
                      style={{ height: "2.15rem", padding: "0 0.6rem", border: "1px solid var(--border-strong)", background: "var(--bg)", color: "var(--fg)" }}
                    >
                      <option value="">Assign editor…</option>
                      {active.publication.editors.map((ed) => (
                        <option key={ed.id} value={ed.id}>{ed.name} ({ed.role})</option>
                      ))}
                    </select>
                    <button type="button" className="tn-btn tn-btn-sm" disabled={busy || !selectedEditor} onClick={() => void assignEditor()}>
                      Assign
                    </button>
                  </div>
                )}

                <div className="desk-article-preview">
                  {/<[a-z][^>]*>/i.test(active.article.body) ? (
                    <div dangerouslySetInnerHTML={{ __html: publicArticleBody(active.article.body) }} />
                  ) : (
                    <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{active.article.body || "Empty manuscript."}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="desk-comment" style={{ display: "block", fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)", marginBottom: "0.35rem" }}>
                    Review comment (attached to decision)
                  </label>
                  <textarea
                    id="desk-comment"
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Specific editorial feedback, fact-check notes, or revision requests…"
                    style={{ width: "100%", padding: "0.7rem", border: "1px solid var(--border-strong)", background: "var(--bg-subtle)", color: "var(--fg)", borderRadius: "var(--radius-control)" }}
                  />
                </div>

                <div className="desk-decision-bar">
                  <button type="button" className="tn-btn tn-btn-sm" disabled={busy} onClick={() => void decide("IN_REVIEW")}>
                    Mark in review
                  </button>
                  <button type="button" className="tn-btn tn-btn-sm" disabled={busy} onClick={() => void decide("REVISION_REQUESTED")}>
                    Request revisions
                  </button>
                  <button type="button" className="tn-btn tn-btn-primary tn-btn-sm" disabled={busy} onClick={() => void decide("APPROVED")}>
                    Approve
                  </button>
                  {active.status === "REJECTED" && (
                    <button type="button" className="tn-btn tn-btn-sm" disabled={busy} onClick={() => void decide("REOPENED")}>
                      Reopen
                    </button>
                  )}
                  <button type="button" className="tn-btn tn-btn-danger tn-btn-sm" disabled={busy} onClick={() => void decide("REJECTED")}>
                    Reject
                  </button>
                  {active.status === "APPROVED" && (
                    <button type="button" className="tn-btn tn-btn-primary tn-btn-sm" disabled={busy} onClick={() => void publishArticle()}>
                      Publish now ↗
                    </button>
                  )}
                  {active.status === "PUBLISHED" && (
                    <Link href={articleHref({ slug: active.article.slug, contentType: active.article.contentType, publication: { slug: active.publication.slug } })} className="tn-btn tn-btn-sm">
                      View live ↗
                    </Link>
                  )}
                </div>

                {active.comments.length > 0 && (
                  <div>
                    <h3 style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", color: "var(--fg-muted)", margin: "0 0 0.5rem" }}>
                      Review history ({active.comments.length})
                    </h3>
                    <ul className="desk-comment-list">
                      {active.comments.map((c) => (
                        <li key={c.id}>
                          <strong>{c.author.name}</strong>{" "}
                          <small style={{ color: "var(--fg-muted)", fontFamily: "var(--font-technical)" }}>
                            {new Date(c.createdAt).toLocaleString()}
                          </small>
                          <p style={{ margin: "0.25rem 0 0", color: "var(--fg-soft)" }}>{c.content}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
