"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Preview = {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  status: string;
  author: { name: string; username: string };
  publication: { name: string; slug: string } | null;
  topics: { name: string; slug: string }[];
};

export default function ArticlePreviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [article, setArticle] = useState<Preview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ article: Preview }>(`/articles/${params.id}/preview`, { method: "POST" })
      .then(({ article: item }) => setArticle(item))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Preview could not be loaded."));
  }, [authLoading, user, router, params.id]);

  if (error) return <div className="page-loading">{error}</div>;
  if (!article) return <div className="page-loading">Preparing preview…</div>;
  return (
    <article className="draft-preview-page">
      <header className="draft-preview-header"><Link href={`/studio/articles/${params.id}`}>← Back to editor</Link><span>{article.status.replaceAll("_", " ")}</span></header>
      <div className="draft-preview-meta"><span>{article.publication?.name || "Independent draft"}</span><time>Private preview</time></div>
      <h1>{article.title}</h1>
      {article.subtitle && <p className="article-dek">{article.subtitle}</p>}
      {article.excerpt && <p className="article-excerpt">{article.excerpt}</p>}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: article.body }} />
      {article.topics.length > 0 && <ul className="story-topics">{article.topics.map((topic) => <li key={topic.slug}><Link href={`/topics/${topic.slug}`}>{topic.name}</Link></li>)}</ul>}
    </article>
  );
}
