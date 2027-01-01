"use client";

import { documentMetadataEntries, sanitizeArticleBody } from "@/lib/content-sanitizer";
import { publicArticleBody, publicMediaUrl } from "@/lib/media";
import { estimateReadingMinutes } from "@/lib/reading-list";

export function PreviewPane({
  title,
  subtitle,
  excerpt,
  body,
  contentType,
  publicationName,
  topics,
  typeMetadata = {},
  coverImageId
}: {
  title: string;
  subtitle: string;
  excerpt: string;
  body: string;
  contentType: string;
  publicationName?: string | null;
  topics: string;
  typeMetadata?: Record<string, unknown>;
  coverImageId?: string | null;
}) {
  const sanitizedBody = sanitizeArticleBody(body);
  const structured = /<[a-z][^>]*>/i.test(sanitizedBody);
  const minutes = estimateReadingMinutes(sanitizedBody);
  const topicList = topics.split(",").map((t) => t.trim()).filter(Boolean);
  const metadataEntries = documentMetadataEntries(typeMetadata);

  return (
    <article className="editor-preview-pane" aria-label="Document live preview">
      <div className="tn-eyebrow">
        {contentType.replaceAll("_", " ")} {publicationName ? `· ${publicationName}` : "· Personal Draft"} · {minutes} min read
      </div>
      {coverImageId && <figure className="public-article-cover"><img src={publicMediaUrl(`/api/v1/media/${coverImageId}/content`)} alt="" /></figure>}
      <h1>{title || "Untitled document"}</h1>
      {subtitle && <p className="article-dek">{subtitle}</p>}
      {excerpt && <p className="article-excerpt">{excerpt}</p>}
      {metadataEntries.length > 0 && (
        <section className="document-metadata">
          <h2>{contentType.replaceAll("_", " ")} details</h2>
          <dl>{metadataEntries.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        </section>
      )}
      <div className="article-body">
        {structured ? (
          <div dangerouslySetInnerHTML={{ __html: publicArticleBody(sanitizedBody) }} />
        ) : sanitizedBody.trim() ? (
          sanitizedBody.split(/\n{2,}/).map((para, idx) => <p key={idx}>{para}</p>)
        ) : (
          <p className="editor-preview-placeholder">Preview will render as you write…</p>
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
