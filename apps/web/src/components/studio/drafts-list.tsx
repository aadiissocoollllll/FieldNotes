"use client";

import Link from "next/link";
import { studioArticleHref } from "@/lib/links";

export type StudioDraftItem = {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  contentType: string;
  publication: { name: string } | null;
  topics: { name: string; slug: string }[];
};

export function DraftsList({
  drafts,
  busyId,
  onDuplicate,
  onArchive,
  onDelete
}: {
  drafts: StudioDraftItem[];
  busyId: string;
  onDuplicate: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string, title: string) => void;
}) {
  if (drafts.length === 0) {
    return (
      <div className="empty-state">
        <h3>No matching documents</h3>
        <p>Start a new document using one of the templates above or clear your filters.</p>
      </div>
    );
  }

  return (
    <div style={{ borderTop: "1px solid var(--border)", borderInline: "1px solid var(--border)" }}>
      {drafts.map((article) => {
        const busy = busyId === article.id;
        return (
          <article key={article.id} className="studio-draft-card">
            <div className="studio-draft-main">
              <Link href={studioArticleHref(article.id)}>{article.title || "Untitled document"}</Link>
              <div className="studio-draft-meta">
                <span>{article.contentType.replaceAll("_", " ")}</span>
                <span>·</span>
                <span>{article.publication?.name || "Personal draft"}</span>
                <span>·</span>
                <span>Edited {new Date(article.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            </div>
            <span className={`status-pill status-${article.status.toLowerCase()}`}>
              {article.status.replaceAll("_", " ")}
            </span>
            <div className="studio-draft-actions">
              <Link href={studioArticleHref(article.id)} className="tn-btn tn-btn-sm">Edit</Link>
              <button
                type="button"
                className="tn-btn tn-btn-ghost tn-btn-sm"
                disabled={busy}
                onClick={() => onDuplicate(article.id)}
              >
                Duplicate
              </button>
              {article.status !== "ARCHIVED" && (
                <button
                  type="button"
                  className="tn-btn tn-btn-ghost tn-btn-sm"
                  disabled={busy}
                  onClick={() => onArchive(article.id)}
                >
                  Archive
                </button>
              )}
              {article.status === "DRAFT" && (
                <button
                  type="button"
                  className="tn-btn tn-btn-danger tn-btn-sm"
                  disabled={busy}
                  onClick={() => onDelete(article.id, article.title)}
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
