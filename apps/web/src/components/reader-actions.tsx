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
    if (!user) return;
    api<{ bookmarks: { id: string }[] }>("/reader/bookmarks")
      .then(({ bookmarks }) => {
        setActive(bookmarks.some((bookmark) => bookmark.id === articleId));
        setError("");
      })
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : "Saved articles are unavailable."));
  }, [user, articleId]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (active) await api(`/articles/${articleId}/bookmark`, { method: "DELETE" });
      else await api(`/articles/${articleId}/bookmark`, { method: "POST" });
      setActive((current) => !current);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "This article could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return <span className="reader-action"><button type="button" className="reader-action-button" disabled={busy} onClick={() => void toggle()} aria-pressed={active}>{active ? "Saved" : "Save article"} <span aria-hidden="true">{active ? "✓" : "+"}</span></button>{error && <span className="reader-action-error" role="status">{error}</span>}</span>;
}

export function FollowButton({
  kind,
  value,
  label
}: {
  kind: "publications" | "authors" | "topics";
  value: string;
  label: string;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api<{ authors: { username: string }[]; publications: { id: string; slug: string }[]; topics: { slug: string }[] }>("/reader/follows")
      .then((result) => {
        if (kind === "authors") setActive(result.authors.some((item) => item.username === value));
        if (kind === "publications") setActive(result.publications.some((item) => item.slug === value));
        if (kind === "topics") setActive(result.topics.some((item) => item.slug === value));
      })
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : `Could not check whether you follow ${label}.`));
  }, [user, kind, value, label]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const path = kind === "publications"
        ? `/publications/${value}/follow`
        : kind === "authors"
          ? `/authors/${value}/follow`
          : `/topics/${value}/follow`;
      await api(path, { method: active ? "DELETE" : "POST" });
      setActive((current) => !current);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : `${label} could not be followed.`);
    } finally {
      setBusy(false);
    }
  }

  return <span className="reader-action"><button type="button" className="reader-action-button" disabled={busy} onClick={() => void toggle()} aria-pressed={active}>{active ? `Following ${label}` : `Follow ${label}`} <span aria-hidden="true">{active ? "✓" : "+"}</span></button>{error && <span className="reader-action-error" role="status">{error}</span>}</span>;
}

export function ArticleEngagementActions({
  articleId,
  detailHref,
  commentCount,
  likeCount,
  repostCount,
  initiallyLiked,
  initiallyReposted
}: {
  articleId: string;
  detailHref: string;
  commentCount: number;
  likeCount: number;
  repostCount: number;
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
    const active = kind === "like" ? liked : reposted;
    setBusy(kind);
    setError("");
    try {
      await api(`/articles/${articleId}/${kind}`, { method: active ? "DELETE" : "POST" });
      if (kind === "like") {
        setLiked(!active);
        setLikes((count) => Math.max(0, count + (active ? -1 : 1)));
      } else {
        setReposted(!active);
        setReposts((count) => Math.max(0, count + (active ? -1 : 1)));
      }
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : `This article could not be ${kind === "like" ? "liked" : "reposted"}.`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="story-engagement">
      <button type="button" className="story-engagement-action" disabled={busy !== null} aria-pressed={liked} onClick={() => void toggle("like")}>
        {liked ? "Liked" : "Like"} <span>{likes}</span>
      </button>
      <Link className="story-engagement-action" href={`${detailHref}#comments`}>Comments <span>{commentCount}</span></Link>
      <button type="button" className="story-engagement-action" disabled={busy !== null} aria-pressed={reposted} onClick={() => void toggle("repost")}>
        {reposted ? "Reposted" : "Repost"} <span>{reposts}</span>
      </button>
      {error && <span className="reader-action-error" role="status">{error}</span>}
    </div>
  );
}
