"use client";

import { publicArticleBody } from "@/lib/media";
import { estimateReadingMinutes } from "@/lib/reading-list";

export function PreviewPane({
  title,
  subtitle,
  excerpt,
  body,
  contentType,
  publicationName,
  topics
}: {
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  contentType: string;
  publicationName?: string | null;
  topics: string;
}) {
  const structured = /<[a-z][^>]*>/i.test(body);
  const minutes = estimateReadingMinutes(body);
  const topicList = topics.split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <article className="editor-preview-pane" aria-label="Document live preview">
      <div className="tn-eyebrow">
        {contentType.replaceAll("_", " ")} {publicationName ? `· ${publicationName}` : "· Personal Draft"} · {minutes} min read
      </div>
      <h1>{title || "Untitled document"}</h1>
      {subtitle && (
        <p style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.3rem", color: "var(--fg-soft)", margin: "0.5rem 0 1rem" }}>
          {subtitle}
        </p>
      )}
      {excerpt && (
        <p style={{ fontSize: "0.95rem", color: "var(--fg-muted)", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
          {excerpt}
        </p>
      )}
      <div className="article-body" style={{ marginTop: "1.5rem" }}>
        {structured ? (
          <div dangerouslySetInnerHTML={{ __html: publicArticleBody(body) }} />
        ) : body.trim() ? (
          body.split(/\n{2,}/).map((para, idx) => <p key={idx}>{para}</p>)
        ) : (
          <p style={{ color: "var(--fg-muted)", fontStyle: "italic" }}>Preview will render as you write…</p>
        )}
      </div>
      {topicList.length > 0 && (
        <ul className="feed-card-topics" style={{ marginTop: "1.75rem" }}>
          {topicList.map((topic) => (
            <li key={topic}><span className="tn-badge">{topic}</span></li>
          ))}
        </ul>
      )}
    </article>
  );
}
