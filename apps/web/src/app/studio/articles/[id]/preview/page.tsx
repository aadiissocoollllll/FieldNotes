"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { publicArticleBody, publicMediaUrl } from "@/lib/media";
import { topicHref } from "@/lib/links";
import { documentMetadataEntries, sanitizeArticleBody } from "@/lib/content-sanitizer";

type Preview = {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  status: string;
  contentType?: string;
  typeMetadata: Record<string, unknown>;
  coverImageId: string | null;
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
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { article: item } = await api<{ article: Preview }>(`/articles/${params.id}/preview`, { method: "POST" });
      setArticle(item);
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) {
        router.replace(`/signin?next=${encodeURIComponent(`/studio/articles/${params.id}/preview`)}`);
      } else {
        setError(problem instanceof ApiError ? problem.message : "Preview could not be loaded.");
      }
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/signin?next=${encodeURIComponent(`/studio/articles/${params.id}/preview`)}`);
      return;
    }
    void load();
  }, [authLoading, user, router, params.id, load]);

  if (loading) {
    return (
      <main className="tn-status-page">
        <span className="tn-eyebrow">Private Preview</span>
        <h1>Preparing preview…</h1>
        <p>Rendering your draft using the public article typography and layout.</p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="tn-status-page" role="alert">
        <span className="tn-eyebrow">Preview Unavailable</span>
        <h1>Could not load this preview.</h1>
        <p>{error || "This draft may have been removed or you may not have access."}</p>
        <div className="tn-status-actions">
          <button type="button" className="tn-btn tn-btn-primary" onClick={() => void load()}>Retry</button>
          <Link href={`/studio/articles/${params.id}`} className="tn-btn">← Back to editor</Link>
        </div>
      </main>
    );
  }

  const sanitizedBody = sanitizeArticleBody(article.body);
  const structuredBody = /<[a-z][^>]*>/i.test(sanitizedBody);
  const metadataEntries = documentMetadataEntries(article.typeMetadata);

  return (
    <article className="draft-preview-page" style={{ maxWidth: "var(--reading)", marginInline: "auto", padding: "clamp(28px, 4vw, 48px) var(--gutter) 96px" }}>
      <header className="draft-preview-header" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem", paddingBottom: "1rem", marginBottom: "2rem", borderBottom: "1px solid var(--rule)" }}>
        <Link href={`/studio/articles/${params.id}`} className="tn-btn tn-btn-sm">← Back to editor</Link>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span className="tn-badge tn-badge-warn">Private Preview</span>
          <span className="tn-badge">{article.status.replaceAll("_", " ")}</span>
        </div>
      </header>

      <div className="draft-preview-meta" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.5rem", fontFamily: "var(--font-mono)", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: "0.75rem" }}>
        <span>{article.publication?.name || "Independent draft"} · {article.author.name}</span>
        {article.contentType && <span>{article.contentType.replaceAll("_", " ")}</span>}
      </div>

      {article.coverImageId && (
        <figure className="public-article-cover">
          <img src={publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`)} alt="" />
        </figure>
      )}
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 400, lineHeight: 1.06, margin: "0 0 1rem", color: "var(--ink)", textWrap: "balance" }}>
        {article.title}
      </h1>
      {article.subtitle && (
        <p className="article-dek" style={{ fontSize: "1.2rem", lineHeight: 1.5, color: "var(--ink-soft)", margin: "0 0 1rem" }}>
          {article.subtitle}
        </p>
      )}
      {article.excerpt && (
        <p className="article-excerpt" style={{ fontSize: "1rem", lineHeight: 1.65, color: "var(--ink-muted)", margin: "0 0 2rem", paddingBottom: "1.5rem", borderBottom: "1px solid var(--rule)" }}>
          {article.excerpt}
        </p>
      )}

      {metadataEntries.length > 0 && (
        <section className="document-metadata">
          <h2>{(article.contentType || "ARTICLE").replaceAll("_", " ")} details</h2>
          <dl>{metadataEntries.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      )}
      <div className="article-body" style={{ fontFamily: "var(--font-display)", fontSize: "1.08rem", lineHeight: 1.78, color: "var(--ink)" }}>
        {structuredBody ? (
          <div dangerouslySetInnerHTML={{ __html: publicArticleBody(sanitizedBody) }} />
        ) : sanitizedBody.trim() ? (
          sanitizedBody.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className="editor-preview-placeholder">Preview will render as you write…</p>
        )}
      </div>

      {article.topics.length > 0 && (
        <ul className="story-topics" style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--rule)" }}>
          {article.topics.map((topic) => (
            <li key={topic.slug}><Link href={topicHref(topic.slug)}>{topic.name}</Link></li>
          ))}
        </ul>
      )}
    </article>
  );
}
