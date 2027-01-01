"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import { DraftsList, TemplatesMenu, type StudioTemplate } from "@/components/studio";

type Investigation = { id: string; title: string; description: string; status: string; updatedAt: string; _count?: { sourceLinks: number; notes: number; articles: number } };
type Publication = { id: string; name: string; slug: string; members: { role: string }[]; _count: { articles: number } };
type ResearchProject = { id: string; title: string };
type Article = { id: string; title: string; status: string; updatedAt: string; contentType: string; publication: { name: string } | null; topics: { name: string; slug: string }[] };

export default function StudioPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<"investigation" | "publication" | "article" | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [articleStatus, setArticleStatus] = useState("");
  const [newContentType, setNewContentType] = useState("STORY");
  const [draftBusyId, setDraftBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const [investigationResult, publicationResult, articleResult, projectResult] = await Promise.all([
        api<{ investigations: Investigation[] }>("/investigations"),
        api<{ publications: Publication[] }>("/publications"),
        api<{ articles: Article[] }>("/articles"),
        api<{ projects: ResearchProject[] }>("/research/projects")
      ]);
      setInvestigations(investigationResult.investigations);
      setPublications(publicationResult.publications);
      setArticles(articleResult.articles);
      setResearchProjects(projectResult.projects);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && problem.status === 401) router.replace("/signin");
      else setError(problem instanceof ApiError ? problem.message : "Your workspace could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authLoading && user) void load();
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, load, router]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("create") !== "article") return;
    const requestedType = query.get("contentType") || "STORY";
    const availableTypes = new Set([
      "STORY", "ARTICLE", "INVESTIGATION", "INTERVIEW", "ESSAY", "ANALYSIS", "OPINION", "REVIEW", "EXPLAINER",
      "RESEARCH_PAPER", "RESEARCH_NOTE", "WHITE_PAPER", "TECHNICAL_REPORT", "RESEARCH_BRIEF", "POLICY_BRIEF",
      "WORKING_PAPER", "CASE_STUDY", "DATASET", "LITERATURE_REVIEW", "REVIEW_ARTICLE"
    ]);
    setNewContentType(availableTypes.has(requestedType) ? requestedType : "STORY");
    setPanel("article");
    window.history.replaceState(null, "", "/studio");
  }, []);

  async function createInvestigation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submitCreate(async () => {
      await api("/investigations", { method: "POST", body: JSON.stringify({ title: form.get("title"), description: form.get("description") }) });
      setPanel(null);
      await load();
    });
  }

  async function createPublication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submitCreate(async () => {
      await api("/publications", { method: "POST", body: JSON.stringify({ name: form.get("name"), description: form.get("description") }) });
      setPanel(null);
      await load();
    });
  }

  async function createArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submitCreate(async () => {
      const contentType = String(form.get("contentType") || "ARTICLE");
      const templates: Record<string, Record<string, string | string[]>> = {
        RESEARCH_PAPER: { abstract: "", keywords: [], researchQuestion: "", methodology: "", findings: "", limitations: "" },
        WHITE_PAPER: { executiveSummary: "", problemStatement: "", context: "", analysis: "", findings: "", recommendations: "", limitations: "" },
        RESEARCH_NOTE: { researchQuestion: "", context: "", observation: "", evidence: "", analysis: "", implications: "", limitations: "" },
        WORKING_PAPER: { abstract: "", context: "", methodology: "", preliminaryFindings: "", limitations: "", nextSteps: "" },
        TECHNICAL_REPORT: { executiveSummary: "", scope: "", requirements: "", methodology: "", findings: "", evaluation: "", recommendations: "" },
        POLICY_BRIEF: { executiveSummary: "", policyProblem: "", evidence: "", policyOptions: "", recommendations: "", risks: "" },
        CASE_STUDY: { summary: "", background: "", problem: "", approach: "", evidence: "", outcomes: "", lessons: "", limitations: "" },
        DATASET: { abstract: "", purpose: "", methodology: "", fields: "", coverage: "", format: "", qualityNotes: "", accessConditions: "", license: "" },
        LITERATURE_REVIEW: { abstract: "", scope: "", searchMethodology: "", inclusionCriteria: "", thematicSynthesis: "", researchGaps: "", limitations: "" },
        ARTICLE: { introduction: "", body: "", conclusion: "" },
        ESSAY: { thesis: "", context: "", argument: "", counterpoint: "", conclusion: "" },
        INVESTIGATION: { lead: "", findings: "", evidence: "", questions: "", conclusion: "" }
      };
      const result = await api<{ article: { id: string } }>("/articles", {
        method: "POST",
        body: JSON.stringify({
          title: form.get("title"),
          contentType,
          typeMetadata: templates[contentType] || {},
          publicationId: form.get("publicationId") || undefined,
          projectId: form.get("projectId") || undefined,
          investigationId: form.get("investigationId") || undefined
        })
      });
      router.push(`/studio/articles/${result.article.id}`);
    });
  }

  async function submitCreate(action: () => Promise<void>) {
    setSaving(true);
    setError("");
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePublication(publication: Publication) {
    if (!window.confirm(`Delete "${publication.name}"? It can only be deleted if it has no stories.`)) return;
    setSaving(true);
    setError("");
    try {
      await api(`/publications/${publication.id}`, { method: "DELETE" });
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "This publication could not be deleted.");
    } finally {
      setSaving(false);
    }
  }

  async function editPublication(publication: Publication) {
    const name = window.prompt("Publication name", publication.name);
    if (!name?.trim()) return;
    const description = window.prompt("Publication description", "") || "";
    setSaving(true);
    setError("");
    try {
      await api(`/publications/${publication.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), description })
      });
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "This publication could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function createFromTemplate(template: StudioTemplate) {
    setSaving(true);
    setError("");
    try {
      const result = await api<{ article: { id: string } }>("/articles", {
        method: "POST",
        body: JSON.stringify({
          title: template.titlePlaceholder,
          contentType: template.contentType,
          typeMetadata: template.metadata
        })
      });
      router.push(`/studio/articles/${result.article.id}`);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not create document from template.");
    } finally {
      setSaving(false);
    }
  }

  async function duplicateDraft(id: string) {
    setDraftBusyId(id);
    setError("");
    try {
      await api(`/articles/${id}/duplicate`, { method: "POST" });
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not duplicate draft.");
    } finally {
      setDraftBusyId("");
    }
  }

  async function archiveDraft(id: string) {
    setDraftBusyId(id);
    setError("");
    try {
      await api(`/articles/${id}/archive`, { method: "POST" });
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not archive draft.");
    } finally {
      setDraftBusyId("");
    }
  }

  async function removeDraft(id: string, title: string) {
    if (!window.confirm(`Delete "${title}" permanently? This cannot be undone.`)) return;
    setDraftBusyId(id);
    setError("");
    try {
      await api(`/articles/${id}`, { method: "DELETE" });
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not delete draft.");
    } finally {
      setDraftBusyId("");
    }
  }

  if (authLoading || loading) return <div className="page-loading"><span className="loading-dot" /> Opening your studio…</div>;

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleInvestigations = investigations.filter((item) =>
    `${item.title} ${item.description}`.toLowerCase().includes(normalizedSearch)
  );
  const visibleArticles = articles.filter((article) =>
    `${article.title} ${article.topics.map(({ name }) => name).join(" ")}`.toLowerCase().includes(normalizedSearch) &&
    (!articleStatus || article.status === articleStatus)
  );

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="overview" />
      <main className="workspace-main">
        <div className="workspace-topline"><span>RESEARCH STUDIO <b>/</b> OVERVIEW</span><span>PRIVATE WORKSPACE <i /></span></div>
        <section className="workspace-welcome">
          <div><span className="eyebrow"><span className="eyebrow-line" /> YOUR THANATOS, IN ONE PLACE</span><h1>Good morning,<br /><em>{user?.name.split(" ")[0]}.</em></h1><p>Pick up the thread. Your next story is already taking shape.</p></div>
          <button className="button button-dark" onClick={() => setPanel("article")}>New work <span>＋</span></button>
        </section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="metric-row">
          <div className="metric-card"><span>ACTIVE INVESTIGATIONS</span><b>{investigations.filter((item) => item.status === "ACTIVE").length.toString().padStart(2, "0")}</b><small>Private, by design</small></div>
          <div className="metric-card"><span>STORIES IN PROGRESS</span><b>{articles.filter((item) => item.status !== "PUBLISHED").length.toString().padStart(2, "0")}</b><small>Drafts and submissions</small></div>
          <div className="metric-card"><span>PUBLICATIONS</span><b>{publications.length.toString().padStart(2, "0")}</b><small>Your editorial homes</small></div>
        </div>
        <div className="workspace-filter-bar">
          <label>Search your workspace<input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Investigations, stories, topics" /></label>
          <label>Story status<select value={articleStatus} onChange={(event) => setArticleStatus(event.target.value)}><option value="">All story statuses</option><option value="DRAFT">Draft</option><option value="SUBMITTED">Submitted</option><option value="IN_REVIEW">In review</option><option value="REVISION_REQUESTED">Revision requested</option><option value="APPROVED">Approved</option><option value="SCHEDULED">Scheduled</option><option value="PUBLISHED">Published</option></select></label>
        </div>
        <section className="workspace-section" id="investigations">
          <div className="workspace-section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> THE PRIVATE RECORD</span><h2>Investigations <span>{investigations.length}</span></h2></div><button className="button button-outline button-small" onClick={() => setPanel("investigation")}>New investigation <span>＋</span></button></div>
          {investigations.length === 0 ? <div className="workspace-empty"><span>⌕</span><div><b>Your first investigation starts with a question.</b><p>Create a private workspace for sources, notes, and the story you’re following.</p></div><button className="text-button" onClick={() => setPanel("investigation")}>Create one ↗</button></div> : visibleInvestigations.length === 0 ? <div className="workspace-empty"><span>⌕</span><div><b>No investigations match that search.</b><p>Try another title or description.</p></div></div> : (
            <div className="investigation-list">
              {visibleInvestigations.map((item, index) => <Link href={`/studio/investigations/${item.id}`} className="investigation-row" key={item.id}>
                <span className={`investigation-glyph glyph-${index % 3}`}>{["⌕", "◉", "⌁"][index % 3]}</span>
                <span className="investigation-name"><b>{item.title}</b><small>{item.description || "Private investigation"} · Updated {new Date(item.updatedAt).toLocaleDateString()}</small></span>
                <span className="investigation-count">{item._count?.sourceLinks ?? 0} sources <i>·</i> {item._count?.notes ?? 0} notes</span><span className="row-arrow">↗</span>
              </Link>)}
            </div>
          )}
        </section>
        <section className="studio-onboarding" aria-label="Workspace onboarding checklist">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <span className="tn-eyebrow">Quick Setup</span>
              <strong style={{ display: "block", fontFamily: "var(--font-editorial-display)", fontSize: "1.25rem", fontWeight: 400, marginTop: "0.2rem" }}>
                Your workspace checklist
              </strong>
            </div>
            <Link href="/following" className="tn-btn tn-btn-sm">Open your feed ↗</Link>
          </div>
          <ul className="studio-onboarding-list">
            <li className={investigations.length > 0 ? "done" : ""}>
              <strong>1. Private investigation</strong>
              <span>Keep sources &amp; notes confidential.</span>
              <button type="button" className="feed-why-btn" style={{ alignSelf: "flex-start" }} onClick={() => setPanel("investigation")}>
                {investigations.length > 0 ? "Completed ✓" : "Start one →"}
              </button>
            </li>
            <li className={articles.length > 0 ? "done" : ""}>
              <strong>2. First draft</strong>
              <span>Write from a structured template.</span>
              <button type="button" className="feed-why-btn" style={{ alignSelf: "flex-start" }} onClick={() => setPanel("article")}>
                {articles.length > 0 ? "Completed ✓" : "Create draft →"}
              </button>
            </li>
            <li className={publications.length > 0 ? "done" : ""}>
              <strong>3. Publication home</strong>
              <span>Optional masthead &amp; team roles.</span>
              <button type="button" className="feed-why-btn" style={{ alignSelf: "flex-start" }} onClick={() => setPanel("publication")}>
                {publications.length > 0 ? "Completed ✓" : "Create publication →"}
              </button>
            </li>
            <li className={articles.some((a) => a.status === "PUBLISHED") ? "done" : ""}>
              <strong>4. Publish publicly</strong>
              <span>Share verified work to Discover.</span>
              <Link href="/discover">{articles.some((a) => a.status === "PUBLISHED") ? "View Discover ✓" : "See public record ↗"}</Link>
            </li>
          </ul>
        </section>

        <section className="workspace-section" id="articles">
          <div className="workspace-section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> PUBLIC DRAFTS &amp; DOCUMENTS</span><h2>Your documents <span>{articles.length}</span></h2></div><button className="button button-outline button-small" onClick={() => setPanel("article")}>New document <span>＋</span></button></div>
          <TemplatesMenu onSelect={(tpl) => void createFromTemplate(tpl)} disabled={saving} />
          <DraftsList
            drafts={visibleArticles}
            busyId={draftBusyId}
            onDuplicate={(id) => void duplicateDraft(id)}
            onArchive={(id) => void archiveDraft(id)}
            onDelete={(id, title) => void removeDraft(id, title)}
          />
        </section>
        <section className="workspace-section" id="publications">
          <div className="workspace-section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR EDITORIAL HOMES</span><h2>Publications <span>{publications.length}</span></h2></div><button className="button button-outline button-small" onClick={() => setPanel("publication")}>Create publication <span>＋</span></button></div>
          {publications.length === 0 ? <div className="workspace-empty"><span>⌂</span><div><b>A publication gives your reporting a public home.</b><p>Set up your editorial identity and invite your first contributors.</p></div><button className="text-button" onClick={() => setPanel("publication")}>Create one ↗</button></div> : (
            <div className="publication-list">{publications.map((publication) => <div className="publication-row" key={publication.id}><span className="publication-monogram">{publication.name.slice(0, 1)}</span><span><b>{publication.name}</b><small>{publication.members[0]?.role.toLowerCase()} · {publication._count.articles} stories</small></span><div className="publication-row-actions"><Link className="button button-outline button-small" href={`/publications/${publication.slug}`} aria-label={`Visit ${publication.name}`}>Visit</Link>{publication.members[0]?.role === "OWNER" && <><button className="text-button" type="button" disabled={saving} onClick={() => void editPublication(publication)}>Edit</button><button className="text-button" type="button" disabled={saving} onClick={() => void deletePublication(publication)}>Delete</button></>}</div></div>)}</div>
          )}
        </section>
        <section className="workspace-section" id="document-types">
          <div className="workspace-section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> DOCUMENT LIBRARY</span><h2>Publication types</h2></div><Link className="button button-outline button-small" href="/research">Browse research <span>↗</span></Link></div>
          <div className="workspace-document-types">
            {[
              ["Articles", "/articles"],
              ["White papers", "/white-papers"],
              ["Research papers", "/research-papers"],
              ["Research notes", "/research-notes"],
              ["Working papers", "/working-papers"],
              ["Technical reports", "/technical-reports"],
              ["Policy briefs", "/policy-briefs"],
              ["Case studies", "/case-studies"],
              ["Datasets", "/datasets"],
              ["Literature reviews", "/literature-reviews"],
              ["Review articles", "/review-articles"]
            ].map(([label, href]) => <Link href={href} key={href}><b>{label}</b><span>↗</span></Link>)}
          </div>
        </section>
      </main>
      {panel && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" onClick={() => setPanel(null)} aria-label="Close">×</button>
          <span className="eyebrow"><span className="eyebrow-line" /> {panel === "investigation" ? "A PRIVATE SPACE" : panel === "publication" ? "YOUR PUBLIC IDENTITY" : "THE NEXT STORY"}</span>
          <h2 id="modal-title">{panel === "investigation" ? "Start an investigation." : panel === "publication" ? "Create a publication." : "Open a new draft."}</h2>
          <p>{panel === "investigation" ? "Keep the record, sources, and open questions together." : panel === "publication" ? "Give your reporting a public home." : "Choose the kind of work you intend to create. The editor and validation rules will follow."}</p>
          {panel === "investigation" ? <form onSubmit={createInvestigation} className="modal-form"><label>Investigation title<input name="title" required minLength={3} maxLength={180} autoFocus placeholder="What are you looking into?" /></label><label>Working description<textarea name="description" maxLength={5000} rows={3} placeholder="A note to your future self…" /></label><button className="button button-dark" disabled={saving}>{saving ? "Creating…" : "Create private workspace"} <span>↗</span></button></form> :
            panel === "publication" ? <form onSubmit={createPublication} className="modal-form"><label>Publication name<input name="name" required minLength={2} maxLength={120} autoFocus placeholder="The name readers will see" /></label><label>About this publication<textarea name="description" maxLength={2000} rows={3} placeholder="What does this publication cover?" /></label><button className="button button-dark" disabled={saving}>{saving ? "Creating…" : "Create publication"} <span>↗</span></button></form> :
              <form onSubmit={createArticle} className="modal-form">
                <label>What are you creating?<select name="contentType" value={newContentType} onChange={(event) => setNewContentType(event.target.value)} required><optgroup label="Editorial"><option value="STORY">Story</option><option value="ARTICLE">Article</option><option value="INVESTIGATION">Investigation</option><option value="INTERVIEW">Interview</option><option value="ESSAY">Essay</option><option value="ANALYSIS">Analysis</option><option value="OPINION">Opinion</option><option value="REVIEW">Review</option><option value="EXPLAINER">Explainer</option></optgroup><optgroup label="Research"><option value="RESEARCH_PAPER">Research paper</option><option value="RESEARCH_NOTE">Research note</option><option value="WHITE_PAPER">White paper</option><option value="TECHNICAL_REPORT">Technical report</option><option value="RESEARCH_BRIEF">Research brief</option><option value="POLICY_BRIEF">Policy brief</option><option value="WORKING_PAPER">Working paper</option><option value="CASE_STUDY">Case study</option><option value="DATASET">Dataset</option><option value="LITERATURE_REVIEW">Literature review</option><option value="REVIEW_ARTICLE">Review article</option></optgroup></select></label>
                <label>Working title<input name="title" required maxLength={240} autoFocus defaultValue="Untitled work" /></label>
                <label>Publication <span className="optional-label">OPTIONAL</span><select name="publicationId" defaultValue=""><option value="">Publish directly on THANATOS</option>{publications.map((publication) => <option value={publication.id} key={publication.id}>{publication.name}</option>)}</select></label>
                <label>Research project <span className="optional-label">OPTIONAL</span><select name="projectId" defaultValue=""><option value="">No project</option>{researchProjects.map((project) => <option value={project.id} key={project.id}>{project.title}</option>)}</select></label>
                <label>Connected investigation <span className="optional-label">OPTIONAL</span><select name="investigationId" defaultValue=""><option value="">None yet</option>{investigations.map((investigation) => <option value={investigation.id} key={investigation.id}>{investigation.title}</option>)}</select></label>
                <button className="button button-dark" disabled={saving}>{saving ? "Opening…" : "Start writing"} <span>↗</span></button>
              </form>}
          {error && <div className="notice notice-error" role="alert">{error}</div>}
        </section>
      </div>}
    </div>
  );
}
