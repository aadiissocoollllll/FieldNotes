"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function BookmarkButton({ articleId }: { articleId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setActive(false);
      return;
    }
    let mounted = true;
    api<{ bookmarks: { id: string }[] }>("/reader/bookmarks")
      .then(({ bookmarks }) => {
        if (!mounted) return;
        setActive(bookmarks.some((bookmark) => bookmark.id === articleId));
        setError("");
      })
      .catch((problem: unknown) => {
        if (mounted) setError(problem instanceof ApiError ? problem.message : "Saved state unavailable.");
      });
    return () => { mounted = false; };
  }, [user, articleId]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    const previous = active;
    setActive(!previous); // optimistic
    setBusy(true);
    setError("");
    try {
      if (previous) await api(`/articles/${articleId}/bookmark`, { method: "DELETE" });
      else await api(`/articles/${articleId}/bookmark`, { method: "POST" });
    } catch (problem) {
      setActive(previous); // rollback
      setError(problem instanceof ApiError ? problem.message : "Could not update bookmark.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="reader-action">
      <button
        type="button"
        className="reader-action-button"
        disabled={busy}
        onClick={() => void toggle()}
        aria-pressed={active}
        aria-label={active ? "Remove bookmark" : "Save bookmark"}
      >
        {active ? "Saved" : "Save"} <span aria-hidden="true">{active ? "✓" : "+"}</span>
      </button>
      {error && <span className="reader-action-error" role="status">{error}</span>}
    </span>
  );
}

export function FollowButton({
  kind,
  value,
  label,
  onChange
}: {
  kind: "publications" | "authors" | "topics";
  value: string;
  label: string;
  onChange?: (following: boolean) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setActive(false);
      return;
    }
    let mounted = true;
    const sync = () => {
      api<{ authors: { username: string }[]; publications: { id: string; slug: string }[]; topics: { slug: string }[] }>("/users/following")
        .then((result) => {
          if (!mounted) return;
          if (kind === "authors") setActive(result.authors.some((item) => item.username === value));
          if (kind === "publications") setActive(result.publications.some((item) => item.slug === value || item.id === value));
          if (kind === "topics") setActive(result.topics.some((item) => item.slug === value));
        })
        .catch(() => {
          // Silently ignore follow status hydration error
        });
    };
    sync();
    window.addEventListener("thanatos:follows-updated", sync);
    return () => {
      mounted = false;
      window.removeEventListener("thanatos:follows-updated", sync);
    };
  }, [user, kind, value]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    const previous = active;
    const next = !previous;
    const apiKind = kind === "authors" ? "author" : kind === "publications" ? "publication" : "topic";
    setActive(next); // optimistic
    onChange?.(next);
    setBusy(true);
    setError("");
    try {
      await api("/users/follow", {
        method: previous ? "DELETE" : "POST",
        body: JSON.stringify({ kind: apiKind, value })
      });
      window.dispatchEvent(new Event("thanatos:follows-updated"));
    } catch (problem) {
      setActive(previous); // rollback
      onChange?.(previous);
      setError(problem instanceof ApiError ? problem.message : `Could not update follow for ${label}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="reader-action">
      <button
        type="button"
        className={active ? "tn-btn tn-btn-sm" : "tn-btn tn-btn-primary tn-btn-sm"}
        disabled={busy}
        onClick={() => void toggle()}
        aria-pressed={active}
      >
        {active ? `Following` : `Follow`} <span aria-hidden="true">{active ? "✓" : "+"}</span>
      </button>
      {error && <span className="reader-action-error" role="status">{error}</span>}
    </span>
  );
}

export function ArticleEngagementActions({
  articleId,
  detailHref,
  likeCount,
  repostCount,
  commentCount,
  initiallyLiked,
  initiallyReposted
}: {
  articleId: string;
  detailHref: string;
  likeCount: number;
  repostCount: number;
  commentCount?: number;
  initiallyLiked: boolean;
  initiallyReposted: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(initiallyLiked);
  const [reposted, setReposted] = useState(initiallyReposted);
  const [likes, setLikes] = useState(likeCount);
  const [reposts, setReposts] = useState(repostCount);
  const [busy, setBusy] = useState<"like" | "repost" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setLiked(initiallyLiked), [initiallyLiked]);
  useEffect(() => setReposted(initiallyReposted), [initiallyReposted]);
  useEffect(() => setLikes(likeCount), [likeCount]);
  useEffect(() => setReposts(repostCount), [repostCount]);

  async function toggle(kind: "like" | "repost") {
    if (!user) {
      router.push("/signin");
      return;
    }
    const previousActive = kind === "like" ? liked : reposted;
    const previousCount = kind === "like" ? likes : reposts;
    const nextActive = !previousActive;
    const nextCount = Math.max(0, previousCount + (nextActive ? 1 : -1));
    if (kind === "like") {
      setLiked(nextActive);
      setLikes(nextCount);
    } else {
      setReposted(nextActive);
      setReposts(nextCount);
    }
    setBusy(kind);
    setError("");
    try {
      await api(`/articles/${articleId}/${kind}`, { method: previousActive ? "DELETE" : "POST" });
    } catch (problem) {
      if (kind === "like") {
        setLiked(previousActive);
        setLikes(previousCount);
      } else {
        setReposted(previousActive);
        setReposts(previousCount);
      }
      setError(problem instanceof ApiError ? problem.message : `Could not update ${kind}.`);
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    const fullUrl = typeof window !== "undefined" ? new URL(detailHref, window.location.origin).toString() : detailHref;
    try {
      if (navigator.share) {
        await navigator.share({ url: fullUrl });
      } else {
        await navigator.clipboard.writeText(fullUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }
    } catch {
      // ignore cancelled share
    }
  }

  return (
    <div className="story-engagement">
      <button type="button" className="story-engagement-action" disabled={busy !== null} aria-pressed={liked} onClick={() => void toggle("like")}>
        {liked ? "Liked" : "Like"} <span>{likes}</span>
      </button>
      <button type="button" className="story-engagement-action" disabled={busy !== null} aria-pressed={reposted} onClick={() => void toggle("repost")}>
        {reposted ? "Reposted" : "Repost"} <span>{reposts}</span>
      </button>
      {typeof commentCount === "number" && (
        <Link className="story-engagement-action" href={`${detailHref}#comments`}>
          Comments <span>{commentCount}</span>
        </Link>
      )}
      <button type="button" className="story-engagement-action" onClick={() => void share()}>
        {copied ? "Copied" : "Share"}
      </button>
      {error && <span className="reader-action-error" role="status">{error}</span>}
    </div>
  );
}
