"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

export default function WritePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ article: { id: string } }>("/articles", {
      method: "POST",
      body: JSON.stringify({ title: "Untitled work", contentType: "ARTICLE" })
    }).then(({ article }) => router.replace(`/studio/articles/${article.id}`)).catch(() => router.replace("/studio"));
  }, [loading, user, router]);
  return <div className="page-loading">Opening a new draft…</div>;
}
