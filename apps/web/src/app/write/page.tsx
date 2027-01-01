"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { ApiError, api } from "@/lib/api";

export default function WritePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/signin?next=/write");
      return;
    }
    api<{ article: { id: string } }>("/articles", {
      method: "POST",
      body: JSON.stringify({ title: "Untitled work", contentType: "ARTICLE" })
    })
      .then(({ article }) => router.replace(`/studio/articles/${article.id}`))
      .catch((problem) => {
        if (problem instanceof ApiError && problem.status === 401) {
          router.replace("/signin?next=/write");
        } else {
          setError(problem instanceof ApiError ? problem.message : "Could not initialize a new draft. Please open Studio to choose a template.");
        }
      });
  }, [loading, user, router]);

  if (error) {
    return (
      <main className="tn-status-page" role="alert">
        <span className="tn-eyebrow">Draft Initialization</span>
        <h1>Could not open a new draft.</h1>
        <p>{error}</p>
        <div className="tn-status-actions">
          <Link href="/studio" className="tn-btn tn-btn-primary">Open Studio</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="tn-status-page">
      <span className="tn-eyebrow">Writing Studio</span>
      <h1>Opening a new draft…</h1>
      <p>Preparing your structured writing canvas and saving your draft record.</p>
    </main>
  );
}
