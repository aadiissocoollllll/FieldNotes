"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function BookmarkButton({ articleId }: { articleId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    api<{ bookmarks: { id: string }[] }>("/reader/bookmarks")
      .then(({ bookmarks }) => setActive(bookmarks.some((bookmark) => bookmark.id === articleId)))
      .catch(() => setActive(false));
  }, [user, articleId]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    setBusy(true);
    try {
      if (active) await api(`/articles/${articleId}/bookmark`, { method: "DELETE" });
      else await api(`/articles/${articleId}/bookmark`, { method: "POST" });
      setActive((current) => !current);
    } finally {
      setBusy(false);
    }
  }

  return <button type="button" className="reader-action-button" disabled={busy} onClick={() => void toggle()} aria-pressed={active}>{active ? "Saved" : "Save article"} <span aria-hidden="true">{active ? "✓" : "+"}</span></button>;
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

  useEffect(() => {
    if (!user) return;
    api<{ authors: { username: string }[]; publications: { id: string; slug: string }[]; topics: { slug: string }[] }>("/reader/follows")
      .then((result) => {
        if (kind === "authors") setActive(result.authors.some((item) => item.username === value));
        if (kind === "publications") setActive(result.publications.some((item) => item.slug === value));
        if (kind === "topics") setActive(result.topics.some((item) => item.slug === value));
      })
      .catch(() => setActive(false));
  }, [user, kind, value]);

  async function toggle() {
    if (!user) {
      router.push("/signin");
      return;
    }
    setBusy(true);
    try {
      const path = kind === "publications"
        ? `/publications/${value}/follow`
        : kind === "authors"
          ? `/authors/${value}/follow`
          : `/topics/${value}/follow`;
      await api(path, { method: active ? "DELETE" : "POST" });
      setActive((current) => !current);
    } finally {
      setBusy(false);
    }
  }

  return <button type="button" className="reader-action-button" disabled={busy} onClick={() => void toggle()} aria-pressed={active}>{active ? `Following ${label}` : `Follow ${label}`} <span aria-hidden="true">{active ? "✓" : "+"}</span></button>;
}
