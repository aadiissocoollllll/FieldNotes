"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type ArticleComment = {
  id: string;
  content: string;
  createdAt: string;
  authorId: string | null;
  author: { name: string; username: string | null; avatarUrl: string | null };
};

export function ArticleComments({ articleId }: { articleId: string }) {
  const { user, loading: authLoading } = useAuth();
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [content, setContent] = useState("");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [editingId, setEditingId] = useState("");
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api<{ comments: ArticleComment[]; total: number }>(`/public/articles/${articleId}/comments`)
      .then((result) => {
        if (!active) return;
        setComments(result.comments);
        setTotal(result.total);
        setLoadError("");
      })
      .catch((problem: unknown) => {
        if (active) setLoadError(problem instanceof ApiError ? problem.message : "Comments are temporarily unavailable.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [articleId, retryCount]);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !content.trim()) return;
    setBusy(true);
    setError("");
    try {
      const result = await api<{ comment: ArticleComment }>(`/articles/${articleId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content })
      });
      setComments((current) => [...current, result.comment]);
      setTotal((current) => current + 1);
      setContent("");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Your comment could not be posted.");
    } finally {
      setBusy(false);
    }
  }

  async function removeComment(commentId: string) {
    setBusy(true);
    setError("");
    try {
      await api(`/articles/${articleId}/comments/${commentId}`, { method: "DELETE" });
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      setTotal((current) => Math.max(0, current - 1));
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The comment could not be removed.");
    } finally {
      setBusy(false);
    }
  }

  async function editComment(commentId: string) {
    if (!editContent.trim()) return;
    setBusy(true);
    setError("");
    try {
      const result = await api<{ comment: ArticleComment }>(`/articles/${articleId}/comments/${commentId}`, {
        method: "PATCH",
        body: JSON.stringify({ content: editContent.trim() })
      });
      setComments((current) => current.map((comment) => comment.id === commentId ? result.comment : comment));
      setEditingId("");
      setEditContent("");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The comment could not be edited.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="comments" className="article-comments" aria-labelledby="article-comments-title">
      <div className="article-comments-heading">
        <div><span className="eyebrow">READER DISCUSSION</span><h2 id="article-comments-title">Comments <span>{total}</span></h2></div>
      </div>
      {error && <p className="article-comments-error" role="status">{error}</p>}
      {loading ? <p className="article-comments-status">Loading discussion…</p> : loadError ? <div className="article-comments-status" role="status"><p>{loadError}</p><button className="button button-outline button-small" type="button" onClick={() => setRetryCount((current) => current + 1)}>Reload comments</button></div> : comments.length ? (
        <ol className="article-comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <div className="article-comment-byline">
                {comment.author.username
                  ? <Link href={`/authors/${comment.author.username}`}>{comment.author.name}</Link>
                  : <span>{comment.author.name}</span>}
                <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time>
                {user?.id === comment.authorId && <><button className="text-button" type="button" disabled={busy} onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }}>Edit</button><button className="text-button" type="button" disabled={busy} onClick={() => void removeComment(comment.id)}>Delete</button></>}
              </div>
              {editingId === comment.id ? (
                <form className="article-comment-edit" onSubmit={(event) => { event.preventDefault(); void editComment(comment.id); }}>
                  <textarea value={editContent} onChange={(event) => setEditContent(event.target.value)} maxLength={3000} rows={4} />
                  <div><button className="button button-dark button-small" type="submit" disabled={busy || !editContent.trim()}>{busy ? "Saving…" : "Save edit"}</button><button className="text-button" type="button" onClick={() => { setEditingId(""); setEditContent(""); }}>Cancel</button></div>
                </form>
              ) : <p>{comment.content}</p>}
            </li>
          ))}
        </ol>
      ) : <p className="article-comments-status">No comments yet. Start a thoughtful discussion.</p>}
      {!authLoading && user ? (
        <form className="article-comment-form" onSubmit={(event) => void submitComment(event)}>
          <label htmlFor={`comment-${articleId}`}>Join the discussion</label>
          <textarea id={`comment-${articleId}`} value={content} onChange={(event) => setContent(event.target.value)} maxLength={3000} rows={4} placeholder="Share a specific question, correction, or perspective." />
          <div><span>{content.length}/3000</span><button className="button button-dark button-small" type="submit" disabled={busy || !content.trim()}>{busy ? "Posting…" : "Post comment"}</button></div>
        </form>
      ) : !authLoading && <p className="article-comments-signin"><Link href="/signin">Sign in</Link> to join the discussion.</p>}
    </section>
  );
}
