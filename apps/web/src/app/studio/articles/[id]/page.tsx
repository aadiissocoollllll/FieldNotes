"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { articleFormats, editorialSections } from "@/config/editorial-sections";
import { RichTextEditor } from "@/components/rich-text-editor";
import { PreviewPane } from "@/components/studio";
import { articleHref } from "@/lib/links";
import { getTemplateByContentType } from "@/config/document-templates";
import { countWords, estimateReadingMinutes } from "@/lib/reading-list";
import { publicMediaUrl } from "@/lib/media";
import { sanitizeArticleBody, sanitizeArticleMetadata } from "@/lib/content-sanitizer";

type Article = {
  id: string; slug: string; title: string; subtitle: string; excerpt: string; body: string; status: string; updatedAt: string; coverImageId?: string | null;
  contentType: string; typeMetadata: Record<string, unknown>; section: string; format: string; topics: { name: string; slug: string }[]; canManagePublication?: boolean;
  publication: { name: string; slug: string } | null;
  availableSources?: { id: string; title: string; type: string; status: string }[];
  references?: { sourceId: string; publicLabel: string; publicNote: string; publicUrl: string; source: { title: string; type: string; originalUrl: string | null } }[];
  availableReferences?: SavedReference[];
  bibliography?: { referenceId: string; citationKey: string; reference: SavedReference }[];
};
type SavedReference = { id: string; title: string; authors: string; year: number | null; publication: string; volume: string; issue: string; pages: string; publisher: string; doi: string; url: string };
type ReviewSubmission = { status: string; submittedAt: string; comments: { content: string; createdAt: string; author: { name: string } }[] };
type ArticleVersion = { id: string; title: string; subtitle: string; excerpt: string; body: string; createdAt: string; author: { name: string } };

export default function ArticleEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [article, setArticle] = useState<Article | null>(null);
  const [fields, setFields] = useState({ title: "", subtitle: "", excerpt: "", body: "", section: "NEWS_REPORTING", format: "ARTICLE", topics: "", typeMetadata: "{}" });
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "unsaved" | "error">("saved");
  const [message, setMessage] = useState("");
  const [correction, setCorrection] = useState({ category: "FACTUAL", description: "" });
  const [revisedBody, setRevisedBody] = useState("");
  const [reviewHistory, setReviewHistory] = useState<ReviewSubmission[]>([]);
  const [versions, setVersions] = useState<ArticleVersion[]>([]);
  const [selectedSource, setSelectedSource] = useState("");
  const [selectedBibliographyReference, setSelectedBibliographyReference] = useState("");
  const [citationKey, setCitationKey] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceNote, setSourceNote] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [baseUpdatedAt, setBaseUpdatedAt] = useState<string | null>(null);
  const [coverUploadBusy, setCoverUploadBusy] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [recoveryFields, setRecoveryFields] = useState<typeof fields | null>(null);
  const [publishedUrl, setPublishedUrl] = useState("");
  const backupKey = `thanatos:draft-backup:${params.id}`;

  const save = useCallback(async (data: typeof fields): Promise<boolean> => {
    setSaveState("saving");
    try {
      let metadata: Record<string, unknown> = {};
      try { metadata = JSON.parse(data.typeMetadata); } catch { metadata = {}; }
      const sanitizedData = {
        ...data,
        body: sanitizeArticleBody(data.body),
        typeMetadata: JSON.stringify(sanitizeArticleMetadata(metadata))
      };
      const result = await api<{ article: Article }>(`/articles/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...sanitizedData,
          topics: sanitizedData.topics.split(",").map((topic) => topic.trim()).filter(Boolean),
          typeMetadata: JSON.parse(sanitizedData.typeMetadata),
          updatedAt: baseUpdatedAt
        })
      });
      setArticle(result.article);
      setSaveState("saved");
      setSavedAt(result.article.updatedAt);
      setBaseUpdatedAt(result.article.updatedAt);
      setMessage("");
      try { localStorage.removeItem(backupKey); } catch { /* ignore */ }
      return true;
    } catch (error) {
      try { localStorage.setItem(backupKey, JSON.stringify({ fields: data, savedAt: new Date().toISOString() })); } catch { /* ignore */ }
      setSaveState("error");
      setMessage(error instanceof ApiError ? error.message : "Draft couldn’t be saved. A local recovery copy was stored in your browser.");
      return false;
    }
  }, [params.id, baseUpdatedAt, backupKey]);

  useEffect(() => {
    let active = true;
    api<{ article: Article }>(`/articles/${params.id}`)
      .then(({ article: item }) => {
        if (!active) return;
        setArticle(item);
        const next = {
          title: item.title,
          subtitle: item.subtitle,
          excerpt: item.excerpt,
          body: item.body,
          section: item.section,
          format: item.format,
          topics: item.topics.map(({ name }) => name).join(", "),
          typeMetadata: JSON.stringify(item.typeMetadata ?? {}, null, 2)
        };
        setFields(next);
        setRevisedBody(item.body);
        setSavedAt(item.updatedAt);
        setBaseUpdatedAt(item.updatedAt);
        try {
          const rawBackup = localStorage.getItem(backupKey);
          if (rawBackup) {
            const parsed = JSON.parse(rawBackup) as { fields?: typeof fields };
            if (parsed.fields && (parsed.fields.body !== next.body || parsed.fields.title !== next.title)) {
              setRecoveryFields(parsed.fields);
            }
          }
        } catch {
          // ignore malformed local backup
        }
      })
      .catch((error: unknown) => {
        if (active) {
          if (error instanceof ApiError && error.status === 401) {
            router.replace(`/signin?next=${encodeURIComponent(`/studio/articles/${params.id}`)}`);
          } else {
            setMessage(error instanceof ApiError ? error.message : "This draft is not available.");
          }
        }
      })
      .finally(() => { if (active) setLoading(false); });
    api<{ submissions: ReviewSubmission[] }>(`/articles/${params.id}/submissions`)
      .then(({ submissions }) => { if (active) setReviewHistory(submissions); })
      .catch((error: unknown) => {
        if (active && error instanceof ApiError && error.status !== 404) setMessage(error.message);
      });
    api<{ versions: ArticleVersion[] }>(`/articles/${params.id}/versions`)
      .then(({ versions: items }) => { if (active) setVersions(items); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [backupKey, params.id, router]);

  useEffect(() => {
    if (!article || (article.status !== "DRAFT" && article.status !== "REVISION_REQUESTED") || saveState !== "unsaved") return;
    const timer = setTimeout(() => void save(fields), 900);
    return () => clearTimeout(timer);
  }, [article, fields, save, saveState]);

  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (saveState === "unsaved" || saveState === "saving" || saveState === "error") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [saveState]);

  function update(field: keyof typeof fields, value: string) {
    const next = { ...fields, [field]: value };
    setFields(next);
    setSaveState("unsaved");
    setMessage("");
  }

  function updateTypeMetadata(key: string, value: string) {
    let metadata: Record<string, unknown> = {};
    try {
      metadata = JSON.parse(fields.typeMetadata);
    } catch {
      metadata = {};
    }
    metadata[key] = value;
    update("typeMetadata", JSON.stringify(metadata, null, 2));
  }

  function metadataValue(key: string): string {
    try {
      const metadata = JSON.parse(fields.typeMetadata) as Record<string, unknown>;
      return typeof metadata[key] === "string" ? metadata[key] : "";
    } catch {
      return "";
    }
  }

  function metadataKeywords(): string {
    try {
      const keywords = (JSON.parse(fields.typeMetadata) as Record<string, unknown>).keywords;
      return Array.isArray(keywords) ? keywords.filter((item): item is string => typeof item === "string").join(", ") : "";
    } catch {
      return "";
    }
  }

  async function uploadArticleImage(file: File): Promise<string | null> {
    const form = new FormData();
    form.append("file", file);
    try {
      const result = await api<{ media: { url: string } }>(`/media/articles/${params.id}`, {
        method: "POST",
        body: form
      });
      setMessage("");
      return result.media.url;
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "The image could not be uploaded.");
      return null;
    }
  }

  async function uploadCoverImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setCoverUploadBusy(true);
    setMessage("");
    const form = new FormData();
    form.append("file", file);
    try {
      const result = await api<{ media: { id: string } }>(`/media/articles/${params.id}/cover`, {
        method: "POST",
        body: form
      });
      setArticle((current) => current ? { ...current, coverImageId: result.media.id } : current);
      setMessage("Cover image uploaded.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "The cover image could not be uploaded.");
    } finally {
      setCoverUploadBusy(false);
      input.value = "";
    }
  }

  async function saveNow() {
    await save(fields);
  }

  async function submit() {
    if (!(await save(fields))) return;
    if (article?.status === "DRAFT" || article?.status === "REVISION_REQUESTED") {
      try {
        await api(`/articles/${params.id}/submit`, { method: "POST", body: JSON.stringify({ message: "Submitted for editorial review." }) });
        router.push("/studio");
      } catch (error) {
        setMessage(error instanceof ApiError ? error.message : "Could not submit this draft.");
      }
    }
  }

  async function publishIndependent() {
    if (!(await save(fields))) return;
    try {
      const result = await api<{ article: { slug: string; contentType?: string; publication?: { slug: string } | null; publishedAt: string } }>(`/articles/${params.id}/publish`, { method: "POST" });
      const liveHref = articleHref({
        slug: result.article.slug,
        contentType: result.article.contentType || article?.contentType,
        publication: result.article.publication ?? article?.publication ?? null
      });
      setArticle((current) => current ? { ...current, status: "PUBLISHED", slug: result.article.slug } : current);
      setPublishedUrl(liveHref);
      setMessage("Published successfully. Your document is now live in the public record.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not publish this work.");
    }
  }

  async function deleteDraft() {
    if (!window.confirm("Delete this draft permanently? This cannot be undone.")) return;
    try {
      await api(`/articles/${params.id}`, { method: "DELETE" });
      router.push("/studio");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not delete this draft.");
    }
  }

  async function createCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api(`/articles/${params.id}/corrections`, {
        method: "POST",
        body: JSON.stringify({ ...correction, ...(revisedBody !== article?.body ? { revisedBody } : {}) })
      });
      setCorrection({ category: "FACTUAL", description: "" });
      setFields((current) => ({ ...current, body: revisedBody }));
      setArticle((current) => current ? { ...current, body: revisedBody } : current);
      setMessage("Correction added to the public record.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Correction could not be added.");
    }
  }

  async function addSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api(`/articles/${params.id}/references`, {
        method: "POST",
        body: JSON.stringify({ sourceId: selectedSource, publicLabel: sourceLabel, publicNote: sourceNote, publicUrl: sourceUrl })
      });
      const result = await api<{ article: Article }>(`/articles/${params.id}`);
      setArticle(result.article);
      setSelectedSource("");
      setSourceLabel("");
      setSourceNote("");
      setSourceUrl("");
      setMessage("Public reference added. Only the label, note, and URL you explicitly selected will appear with the published story.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not add this public reference.");
    }
  }

  async function addBibliographyReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api(`/articles/${params.id}/bibliography`, {
        method: "POST",
        body: JSON.stringify({ referenceId: selectedBibliographyReference, citationKey })
      });
      const result = await api<{ article: Article }>(`/articles/${params.id}`);
      setArticle(result.article);
      setSelectedBibliographyReference("");
      setCitationKey("");
      setMessage("Saved reference added to the bibliography. Citation details will appear in the published document.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not add this bibliography reference.");
    }
  }

  async function removeBibliographyReference(referenceId: string) {
    try {
      await api(`/articles/${params.id}/bibliography/${referenceId}`, { method: "DELETE" });
      const result = await api<{ article: Article }>(`/articles/${params.id}`);
      setArticle(result.article);
      setMessage("Bibliography reference removed.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not remove this bibliography reference.");
    }
  }

  async function schedulePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!scheduledAt) return;
    try {
      const result = await api<{ article: { status: string; scheduledAt: string } }>(`/articles/${params.id}/schedule`, {
        method: "POST",
        body: JSON.stringify({ scheduledAt })
      });
      setArticle((current) => current ? { ...current, status: result.article.status } : current);
      setMessage(`Publication scheduled for ${new Date(result.article.scheduledAt).toLocaleString()}.`);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not schedule this story.");
    }
  }

  async function unpublish() {
    try {
      await api(`/articles/${params.id}/unpublish`, { method: "POST" });
      setArticle((current) => current ? { ...current, status: "ARCHIVED" } : current);
      setMessage("This story is archived and no longer appears in public discovery.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "The story could not be unpublished.");
    }
  }

  if (loading) return <div className="page-loading"><span className="loading-dot" /> Opening your draft…</div>;
  if (!article) return <div className="page-loading">{message || "This draft is not available."}</div>;

  const published = article.status === "PUBLISHED";
  const editable = article.status === "DRAFT" || article.status === "REVISION_REQUESTED" || article.status === "PUBLISHED";

  return (
    <div className="editor-page">
      <header className="editor-topbar">
        <Link href="/studio" className="editor-back">← <span>Studio</span></Link>
        <div className="editor-context"><span className={`status-pill status-${article.status.toLowerCase()}`}>{article.status.replaceAll("_", " ")}</span><span>{article.publication?.name || "Independent draft"}</span></div>
        <div className="editor-actions">
          <span className={`save-indicator save-${saveState}`}><i /> {saveState === "saving" ? "Saving" : saveState === "unsaved" ? "Unsaved changes" : saveState === "error" ? "Save failed (backup stored)" : savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Not saved yet"}</span>
          <button type="button" className="button button-outline button-small" onClick={() => setPreviewMode((v) => !v)} aria-pressed={previewMode}>
            {previewMode ? "Back to editor" : "Live preview"}
          </button>
          <Link className="button button-outline button-small" href={`/studio/articles/${params.id}/preview`}>Full preview</Link>
          {editable && <>
            <button className="button button-outline button-small" onClick={() => void saveNow()} disabled={saveState === "saving"}>Save now</button>
            {article.publication
              ? <button className="button button-dark button-small" onClick={() => void submit()}>{article.status === "SUBMITTED" || article.status === "IN_REVIEW" ? "Submitted" : "Submit to editor"} <span>↗</span></button>
              : <button className="button button-dark button-small" onClick={() => void publishIndependent()}>Publish now <span>↗</span></button>}
            <button className="text-button" onClick={() => void deleteDraft()} type="button">Delete draft</button>
          </>}
          {published && article.canManagePublication && <button className="button button-outline button-small" onClick={() => void unpublish()}>Unpublish</button>}
        </div>
      </header>
      <div className="editor-layout">
        <aside className="editor-outline"><span className="eyebrow">IN THIS STORY</span><a href="#headline">Headline</a><a href="#dek">The summary</a><a href="#body">Story body</a><a href="#editorial-help">Editorial process</a><div className="editor-private"><span>◇</span><b>Drafts are private</b><p>Editors only see your story after you submit it for review.</p></div></aside>
        <main className="editor-canvas">
          {publishedUrl && (
            <div className="editor-published-banner" role="status">
              <span><strong>Published!</strong> Your document is now live and indexed in Discover.</span>
              <Link href={publishedUrl}>View published article ↗</Link>
            </div>
          )}
          {recoveryFields && (
            <div className="editor-recovery-banner" role="alert">
              <span>An unsaved local backup was recovered from your browser after a previous failed save.</span>
              <div style={{ display: "flex", gap: "0.45rem" }}>
                <button type="button" className="tn-btn tn-btn-primary tn-btn-sm" onClick={() => { setFields(recoveryFields); setSaveState("unsaved"); setRecoveryFields(null); }}>Restore backup</button>
                <button type="button" className="tn-btn tn-btn-sm" onClick={() => { try { localStorage.removeItem(backupKey); } catch { /* ignore */ } setRecoveryFields(null); }}>Discard</button>
              </div>
            </div>
          )}
          <div className="editor-quick-bar">
            <span>{article.contentType.replaceAll("_", " ")} · {article.publication?.name || "Personal draft"}</span>
            <span>
              {countWords(fields.body)} words · {estimateReadingMinutes(fields.body)} min read ·{" "}
              <Link href={`/docs/tutorials/publishing#${getTemplateByContentType(article.contentType)?.helpAnchor || "lifecycle"}`} style={{ color: "var(--accent-signal)", textDecoration: "underline" }}>
                Format guide ↗
              </Link>
            </span>
          </div>
          {previewMode ? (
            <PreviewPane
              title={fields.title}
              subtitle={fields.subtitle}
              excerpt={fields.excerpt}
              body={fields.body}
              contentType={article.contentType}
              publicationName={article.publication?.name}
              topics={fields.topics}
            />
          ) : <>
          <div className="editor-meta"><span>THANATOS / {article.contentType.replaceAll("_", " ")} EDITOR</span><span>{published ? "PUBLISHED WORK" : "WORKING DRAFT"} <i /></span></div>
          <section className="article-writing">
            <section className="cover-image-picker" aria-labelledby="cover-image-title">
              <div><span className="editor-field-title" id="cover-image-title">COVER IMAGE</span><p>Upload a JPEG, PNG, or WebP image from your device. The image appears on feed cards and the published article.</p></div>
              {article.coverImageId
                ? <img className="cover-image-preview" src={publicMediaUrl(`/api/v1/media/${article.coverImageId}/content`)} alt="Current article cover" />
                : <div className="cover-image-placeholder">Choose a cover for this story</div>}
              <label className="button button-outline button-small" htmlFor="article-cover-file">{coverUploadBusy ? "Uploading…" : article.coverImageId ? "Replace cover image" : "Upload cover image"}</label>
              <input id="article-cover-file" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadCoverImage(event)} disabled={!editable || coverUploadBusy} />
            </section>
            <label className="editor-field-title" htmlFor="article-title">HEADLINE</label>
            <input id="article-title" className="editor-title-input" value={fields.title} onChange={(event) => update("title", event.target.value)} disabled={!editable} placeholder="A clear, considered headline" maxLength={240} />
            <label className="editor-field-title" htmlFor="article-subtitle">SUBTITLE <span className="optional-label">OPTIONAL</span></label>
            <input id="article-subtitle" className="editor-subtitle-input" value={fields.subtitle} onChange={(event) => update("subtitle", event.target.value)} disabled={!editable} placeholder="A little more of the story" maxLength={300} />
            <label className="editor-field-title" htmlFor="article-excerpt">PUBLIC SUMMARY <span className="optional-label">UP TO 500 CHARACTERS</span></label>
            <textarea id="article-excerpt" className="editor-excerpt-input" value={fields.excerpt} onChange={(event) => update("excerpt", event.target.value)} disabled={!editable} placeholder="A concise introduction for readers…" maxLength={500} rows={3} />
            <div className="editor-classification">
              <label className="editor-field-title" htmlFor="article-section">EDITORIAL SECTION</label>
              <select id="article-section" value={fields.section} onChange={(event) => update("section", event.target.value)} disabled={!editable}>
                {editorialSections.map((section) => <option key={section.value} value={section.value}>{section.title}</option>)}
              </select>
              <label className="editor-field-title" htmlFor="article-format">CONTENT FORMAT</label>
              <select id="article-format" value={fields.format} onChange={(event) => update("format", event.target.value)} disabled={!editable}>
                {articleFormats.map((format) => <option key={format.value} value={format.value}>{format.title}</option>)}
              </select>
              <label className="editor-field-title" htmlFor="article-topics">TOPICS <span className="optional-label">SEPARATE WITH COMMAS</span></label>
              <input id="article-topics" value={fields.topics} onChange={(event) => update("topics", event.target.value)} disabled={!editable} maxLength={600} placeholder="e.g. public records, water policy" />
            </div>
            {["RESEARCH_PAPER", "WORKING_PAPER"].includes(article.contentType) && <section className="document-editor-fields" aria-labelledby="research-paper-fields">
              <span id="research-paper-fields" className="eyebrow">RESEARCH PAPER STRUCTURE</span>
              <p className="editor-helper-note">Need guidance on what makes a strong abstract, methodology, or limitations statement? <Link href="/docs/tutorials/publishing#research-paper">Read the research paper workflow ↗</Link></p>
              <label className="editor-field-title" htmlFor="research-abstract">ABSTRACT</label>
              <textarea id="research-abstract" value={metadataValue("abstract")} onChange={(event) => updateTypeMetadata("abstract", event.target.value)} disabled={!editable} rows={5} />
              <label className="editor-field-title" htmlFor="research-question">RESEARCH QUESTION</label>
              <textarea id="research-question" value={metadataValue("researchQuestion")} onChange={(event) => updateTypeMetadata("researchQuestion", event.target.value)} disabled={!editable} rows={3} />
              <label className="editor-field-title" htmlFor="research-methodology">METHODOLOGY</label>
              <textarea id="research-methodology" value={metadataValue("methodology")} onChange={(event) => updateTypeMetadata("methodology", event.target.value)} disabled={!editable} rows={5} />
              <label className="editor-field-title" htmlFor="research-findings">RESULTS / FINDINGS</label>
              <textarea id="research-findings" value={metadataValue("findings")} onChange={(event) => updateTypeMetadata("findings", event.target.value)} disabled={!editable} rows={5} />
              <label className="editor-field-title" htmlFor="research-limitations">LIMITATIONS</label>
              <textarea id="research-limitations" value={metadataValue("limitations")} onChange={(event) => updateTypeMetadata("limitations", event.target.value)} disabled={!editable} rows={4} />
              <label className="editor-field-title" htmlFor="research-affiliations">AFFILIATIONS</label>
              <input id="research-affiliations" value={metadataValue("affiliations")} onChange={(event) => updateTypeMetadata("affiliations", event.target.value)} disabled={!editable} />
              <label className="editor-field-title" htmlFor="research-keywords">KEYWORDS <span className="optional-label">SEPARATE WITH COMMAS</span></label>
              <input id="research-keywords" value={metadataKeywords()} onChange={(event) => {
                let metadata: Record<string, unknown> = {};
                try { metadata = JSON.parse(fields.typeMetadata); } catch { metadata = {}; }
                metadata.keywords = event.target.value.split(",").map((item) => item.trim()).filter(Boolean);
                update("typeMetadata", JSON.stringify(metadata, null, 2));
              }} disabled={!editable} />
              <label className="editor-field-title" htmlFor="research-version">VERSION</label>
              <input id="research-version" value={metadataValue("version")} onChange={(event) => updateTypeMetadata("version", event.target.value)} disabled={!editable} />
            </section>}
            {article.contentType === "RESEARCH_NOTE" && <section className="document-editor-fields" aria-labelledby="research-note-fields">
              <span id="research-note-fields" className="eyebrow">RESEARCH NOTE STRUCTURE</span>
              {[
                ["researchQuestion", "RESEARCH QUESTION"],
                ["background", "BACKGROUND"],
                ["observations", "OBSERVATIONS"],
                ["analysis", "ANALYSIS"],
                ["findings", "FINDINGS"],
                ["uncertainties", "UNCERTAINTIES"],
                ["openQuestions", "OPEN QUESTIONS"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`note-${key}`}>{label}</label><textarea id={`note-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={4} /></div>)}
            </section>}
            {["WHITE_PAPER", "TECHNICAL_REPORT", "RESEARCH_BRIEF", "POLICY_BRIEF"].includes(article.contentType) && <section className="document-editor-fields" aria-labelledby="document-fields">
              <span id="document-fields" className="eyebrow">DOCUMENT STRUCTURE</span>
              {article.contentType === "POLICY_BRIEF" && [
                ["audience", "INTENDED AUDIENCE"],
                ["keyMessages", "KEY MESSAGES"],
                ["policyOptions", "POLICY OPTIONS"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`document-${key}`}>{label}</label><textarea id={`document-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={3} /></div>)}
              {[
                ["executiveSummary", "EXECUTIVE SUMMARY"],
                ["problemStatement", "PROBLEM STATEMENT"],
                ["scope", "SCOPE"],
                ["methodology", "METHODOLOGY"],
                ["analysis", "ANALYSIS"],
                ["findings", "FINDINGS"],
                ["limitations", "LIMITATIONS"],
                ["recommendations", "RECOMMENDATIONS"],
                ["version", "VERSION"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`document-${key}`}>{label}</label>{key === "version" ? <input id={`document-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} /> : <textarea id={`document-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={4} />}</div>)}
            </section>}
            {article.contentType === "CASE_STUDY" && <section className="document-editor-fields" aria-labelledby="case-study-fields">
              <span id="case-study-fields" className="eyebrow">CASE STUDY STRUCTURE</span>
              {[
                ["context", "SETTING AND CONTEXT"],
                ["caseSelection", "CASE SELECTION"],
                ["objectives", "OBJECTIVES"],
                ["methods", "METHODS"],
                ["caseDescription", "CASE DESCRIPTION"],
                ["outcomes", "OUTCOMES"],
                ["lessons", "LESSONS LEARNED"],
                ["limitations", "LIMITATIONS"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`case-${key}`}>{label}</label><textarea id={`case-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={4} /></div>)}
            </section>}
            {article.contentType === "DATASET" && <section className="document-editor-fields" aria-labelledby="dataset-fields">
              <span id="dataset-fields" className="eyebrow">DATASET DOCUMENTATION</span>
              {[
                ["abstract", "DATASET ABSTRACT"],
                ["methodology", "COLLECTION AND PROCESSING METHODS"],
                ["coverage", "GEOGRAPHIC AND TEMPORAL COVERAGE"],
                ["variables", "VARIABLES AND DEFINITIONS"],
                ["collectionPeriod", "COLLECTION PERIOD"],
                ["qualityNotes", "QUALITY AND VALIDATION NOTES"],
                ["accessConditions", "ACCESS CONDITIONS"],
                ["license", "LICENSE"],
                ["citation", "RECOMMENDED CITATION"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`dataset-${key}`}>{label}</label><textarea id={`dataset-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={3} /></div>)}
            </section>}
            {article.contentType === "LITERATURE_REVIEW" && <section className="document-editor-fields" aria-labelledby="literature-review-fields">
              <span id="literature-review-fields" className="eyebrow">LITERATURE REVIEW STRUCTURE</span>
              {[
                ["abstract", "ABSTRACT"],
                ["scope", "REVIEW SCOPE"],
                ["searchMethodology", "SEARCH METHODOLOGY"],
                ["inclusionCriteria", "INCLUSION AND EXCLUSION CRITERIA"],
                ["thematicSynthesis", "THEMATIC SYNTHESIS"],
                ["comparativeAnalysis", "COMPARATIVE ANALYSIS"],
                ["researchGaps", "RESEARCH GAPS"],
                ["limitations", "LIMITATIONS"],
                ["conclusion", "CONCLUSION"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`review-${key}`}>{label}</label><textarea id={`review-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={4} /></div>)}
            </section>}
            {article.contentType === "REVIEW_ARTICLE" && <section className="document-editor-fields" aria-labelledby="review-article-fields">
              <span id="review-article-fields" className="eyebrow">REVIEW ARTICLE STRUCTURE</span>
              {[
                ["abstract", "ABSTRACT"],
                ["scope", "SCOPE"],
                ["synthesis", "SYNTHESIS"],
                ["comparison", "COMPARATIVE ANALYSIS"],
                ["evaluation", "CRITICAL EVALUATION"],
                ["limitations", "LIMITATIONS"],
                ["conclusion", "CONCLUSION"]
              ].map(([key, label]) => <div key={key}><label className="editor-field-title" htmlFor={`article-review-${key}`}>{label}</label><textarea id={`article-review-${key}`} value={metadataValue(key)} onChange={(event) => updateTypeMetadata(key, event.target.value)} disabled={!editable} rows={4} /></div>)}
            </section>}
            {["ARTICLE", "STORY", "ESSAY", "ANALYSIS", "INTERVIEW", "EXPLAINER", "OPINION", "REVIEW", "INVESTIGATION"].includes(article.contentType) && <section className="document-editor-fields" aria-labelledby="editorial-fields">
              <span id="editorial-fields" className="eyebrow">EDITORIAL STRUCTURE</span>
              <p className="editor-helper-note">Review framing, attribution, and correction guidance in the <Link href={`/docs/tutorials/publishing#${article.contentType === "INVESTIGATION" ? "investigation" : "editorial-article"}`}>publishing guide ↗</Link>.</p>
              {(getTemplateByContentType(article.contentType)?.fields || []).map((field) => (
                <div key={field.key}>
                  <label className="editor-field-title" htmlFor={`editorial-${field.key}`}>{field.label.toUpperCase()}</label>
                  {field.kind === "text" ? (
                    <input id={`editorial-${field.key}`} value={metadataValue(field.key)} onChange={(event) => updateTypeMetadata(field.key, event.target.value)} disabled={!editable} placeholder={field.placeholder} />
                  ) : (
                    <textarea id={`editorial-${field.key}`} value={metadataValue(field.key)} onChange={(event) => updateTypeMetadata(field.key, event.target.value)} disabled={!editable} rows={field.rows || 3} placeholder={field.placeholder} />
                  )}
                </div>
              ))}
            </section>}
            <div className="editor-separator"><span>THE DOCUMENT</span><i /></div>
            <label className="sr-only" htmlFor="article-body">Article body</label>
            {getTemplateByContentType(article.contentType)?.guidance?.length ? (
              <aside className="template-guidance-panel" aria-label="Template guidance">
                <span className="eyebrow">TEMPLATE GUIDANCE</span>
                <ul>
                  {getTemplateByContentType(article.contentType)!.guidance!.map((item) => {
                    const section = getTemplateByContentType(article.contentType)!.sections?.find((candidate) => candidate.id === item.sectionId);
                    return (
                      <li key={item.sectionId}>
                        {section && <b>{section.title}</b>}
                        <span>{item.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </aside>
            ) : null}
            <div id="article-body"><RichTextEditor value={fields.body} onChange={(value) => update("body", value)} onImageUpload={uploadArticleImage} disabled={!editable} placeholder="Start with what you know. Build on what you can show. Separate fact from what remains uncertain." /></div>
            <div className="editor-word-count">{fields.body.trim() ? fields.body.trim().split(/\s+/).length : 0} WORDS <span>·</span> {fields.body.length.toLocaleString()} CHARACTERS</div>
          </section>
          {message && <div className={/added|archived/i.test(message) ? "notice notice-success" : "notice notice-error"} role="status">{message}</div>}
          {(article.status === "APPROVED" || article.status === "SCHEDULED") && <section className="scheduling-panel"><span className="eyebrow"><span className="eyebrow-line" /> PUBLICATION TIMING</span><h2>{article.status === "SCHEDULED" ? "Publication is scheduled." : "Schedule publication."}</h2>{article.status === "APPROVED" ? <form className="modal-form" onSubmit={schedulePublish}><label>Publish at<input type="datetime-local" required value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} /></label><button className="button button-dark button-small">Schedule story <span>↗</span></button></form> : <p>The approved story will publish automatically at the scheduled time.</p>}</section>}
          {editable && article.availableSources && <section className="reference-manager"><span className="eyebrow"><span className="eyebrow-line" /> SUPPORTING MATERIAL</span><h2>Connect a source.</h2><p>Your private source title, URL, and notes stay private unless you enter the exact public details to share below.</p>{article.availableSources.length > 0 ? <form className="modal-form" onSubmit={addSource}><label>Source<select required value={selectedSource} onChange={(event) => setSelectedSource(event.target.value)}><option value="">Choose a source from your workspace</option>{article.availableSources.map((source) => <option key={source.id} value={source.id}>{source.title} · {source.type.toLowerCase()}</option>)}</select></label><label>Public citation label<input value={sourceLabel} onChange={(event) => setSourceLabel(event.target.value)} maxLength={240} placeholder="How should this source appear to readers?" /></label><label>Public URL <span className="optional-label">OPTIONAL — ENTER ONLY IF SAFE TO SHARE</span><input type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} maxLength={2048} placeholder="https://…" /></label><label>Public context <span className="optional-label">OPTIONAL</span><textarea value={sourceNote} onChange={(event) => setSourceNote(event.target.value)} maxLength={1000} rows={2} placeholder="A note that is safe to share publicly." /></label><button className="button button-outline button-small" disabled={!selectedSource}>Add public reference <span>＋</span></button></form> : <p>Connect an investigation to this document to select its sources.</p>}{article.references && article.references.length > 0 && <ul className="reference-list">{article.references.map((reference) => <li key={reference.sourceId}><b>{reference.publicLabel || reference.source.title}</b><small>{reference.source.type.toLowerCase()} · {reference.publicNote || "No public context"}</small></li>)}</ul>}</section>}
          {editable && article.availableReferences && <section className="reference-manager"><span className="eyebrow"><span className="eyebrow-line" /> RESEARCH BIBLIOGRAPHY</span><h2>Build the reference list.</h2><p>Add sources from your private reference library. Only bibliographic fields are exposed with a published document; private abstracts and notes stay private.</p>{article.availableReferences.length > 0 ? <form className="modal-form" onSubmit={addBibliographyReference}><label>Saved reference<select required value={selectedBibliographyReference} onChange={(event) => setSelectedBibliographyReference(event.target.value)}><option value="">Choose a reference</option>{article.availableReferences.map((reference) => <option key={reference.id} value={reference.id}>{reference.authors || "Author unknown"}{reference.year ? ` (${reference.year})` : ""} · {reference.title}</option>)}</select></label><label>Citation key <span className="optional-label">OPTIONAL</span><input value={citationKey} onChange={(event) => setCitationKey(event.target.value)} maxLength={80} placeholder="e.g. Smith2025" /></label><button className="button button-outline button-small" disabled={!selectedBibliographyReference}>Add to bibliography <span>＋</span></button></form> : <p>Add sources in the <Link href="/studio/references">reference library</Link> first.</p>}{article.bibliography && article.bibliography.length > 0 && <ol className="reference-list">{article.bibliography.map(({ referenceId, citationKey: key, reference }) => <li key={referenceId}><b>{reference.authors || "Author unknown"}{reference.year ? ` (${reference.year})` : ""}. {reference.title}.</b><small>{[reference.publication, reference.volume, reference.issue, reference.pages].filter(Boolean).join(", ")}{reference.doi ? ` · doi:${reference.doi}` : ""}{key ? ` · [${key}]` : ""}</small>{editable && <button className="text-button" type="button" onClick={() => void removeBibliographyReference(referenceId)}>Remove</button>}</li>)}</ol>}</section>}
          {reviewHistory.length > 0 && <section className="review-history"><span className="eyebrow"><span className="eyebrow-line" /> EDITORIAL HISTORY</span>{reviewHistory.map((submission, index) => <article key={`${submission.submittedAt}-${index}`}><span className={`status-pill status-${submission.status.toLowerCase()}`}>{submission.status.replaceAll("_", " ")}</span><time>{new Date(submission.submittedAt).toLocaleDateString()}</time>{submission.comments.map((comment, commentIndex) => <p key={commentIndex}><b>{comment.author.name}:</b> {comment.content}</p>)}</article>)}</section>}
          {versions.length > 0 && <section className="version-history"><span className="eyebrow"><span className="eyebrow-line" /> SAVED VERSIONS</span><h2>Revision history.</h2>{versions.map((version) => <details key={version.id}><summary>{version.title} · {new Date(version.createdAt).toLocaleString()} · {version.author.name}</summary><h3>{version.subtitle || version.title}</h3><p>{version.excerpt}</p><div dangerouslySetInnerHTML={{ __html: version.body }} /></details>)}</section>}
          {published && <section className="correction-form-section" id="editorial-help"><span className="eyebrow"><span className="eyebrow-line" /> KEEP THE PUBLIC RECORD CURRENT</span><h2>Document a correction.</h2><p>Preserve reader trust by explaining what changed and why. A revised story will preserve its previous version.</p><form className="modal-form" onSubmit={createCorrection}><label>Correction category<select value={correction.category} onChange={(event) => setCorrection({ ...correction, category: event.target.value })}><option value="FACTUAL">Factual correction</option><option value="CLARIFICATION">Clarification</option><option value="UPDATED_INFORMATION">Updated information</option><option value="TYPOGRAPHICAL">Typographical correction</option><option value="RETRACTION">Retraction</option></select></label><label>What changed?<textarea required minLength={10} maxLength={5000} rows={4} value={correction.description} onChange={(event) => setCorrection({ ...correction, description: event.target.value })} placeholder="Describe the correction clearly for readers." /></label><label>Revised story text <span className="optional-label">OPTIONAL</span><textarea value={revisedBody} onChange={(event) => setRevisedBody(event.target.value)} maxLength={100000} rows={10} /></label><button className="button button-dark button-small">Add to public record <span>↗</span></button></form></section>}
          {published && article.publication && <Link className="button button-outline" href={`/article/${article.publication.slug}/${article.slug}`}>View published story ↗</Link>}
          {!published && article.status !== "ARCHIVED" && <section id="editorial-help" className="editor-editorial-help"><span className="eyebrow">BEFORE YOU SUBMIT</span><p>Submitting shares this article with the publication’s editors. Your investigation, private notes, and unselected sources remain private.</p></section>}
          {article.status === "ARCHIVED" && <section className="editor-editorial-help"><span className="eyebrow">ARCHIVED DOCUMENT</span><p>This document is not available in public discovery. Its research and references remain under their existing access rules.</p></section>}
          </>}
        </main>
        <aside className="editor-right-rail"><div className="rail-card"><span className="eyebrow">YOUR DRAFT</span><div className="rail-row"><span>Word count</span><b>{fields.body.trim() ? fields.body.trim().split(/\s+/).length : 0}</b></div><div className="rail-row"><span>Status</span><b>{article.status.toLowerCase().replaceAll("_", " ")}</b></div><div className="rail-row"><span>Last saved</span><b>{savedAt ? new Date(savedAt).toLocaleString() : "Not saved yet"}</b></div></div><div className="rail-card rail-tip"><span>✳</span><b>Follow the evidence.</b><p>Link sources to specific claims before sharing your work with editors.</p><Link href="/studio">Back to your sources ↗</Link></div><div className="rail-confidential"><span>◇</span> {published ? "PUBLIC STORY · VERSIONS PRESERVED" : article.status === "ARCHIVED" ? "ARCHIVED · NOT PUBLIC" : "CONFIDENTIAL UNTIL SUBMITTED"}</div></aside>
      </div>
    </div>
  );
}
