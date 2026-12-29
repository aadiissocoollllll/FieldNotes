"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Project = { id: string; title: string; description: string; status: string; updatedAt: string; _count: { documents: number; references: number } };

export default function ResearchProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const result = await api<{ projects: Project[] }>("/research/projects");
      setProjects(result.projects);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Research projects could not be loaded.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void load(); }, []);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await api("/research/projects", { method: "POST", body: JSON.stringify({ title: form.get("title"), description: form.get("description") }) });
      event.currentTarget.reset();
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Project could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="investigations" />
      <main className="workspace-main research-projects">
        <div className="workspace-topline"><span>RESEARCH WORKSPACE <b>/</b> PROJECTS</span><span>PRIVATE <i /></span></div>
        <section className="research-project-heading"><span className="eyebrow">RESEARCH ORGANIZATION</span><h1>Projects for<br /><em>questions in motion.</em></h1><p>Keep documents, references, datasets, collaborators, tasks and publication outputs connected to the work they support.</p></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <section className="research-project-create"><div><span className="eyebrow">NEW PROJECT</span><h2>Start with a clear question.</h2></div><form onSubmit={createProject}><label>Project title<input name="title" required minLength={2} maxLength={180} /></label><label>Working description<textarea name="description" maxLength={5000} rows={4} /></label><button className="button button-dark" disabled={busy}>{busy ? "Creating…" : "Create project"} <span>＋</span></button></form></section>
        <section className="research-project-list"><div className="reference-results-heading"><span className="eyebrow">ACTIVE WORK</span><h2>{loading ? "Loading…" : `${projects.length} project${projects.length === 1 ? "" : "s"}`}</h2></div>{projects.length === 0 && !loading ? <div className="workspace-empty"><span>⌕</span><div><b>No research project yet.</b><p>Create a project to organize documents and references around a shared question.</p></div></div> : projects.map((project) => <Link className="research-project-row" href={`/studio/projects/${project.id}`} key={project.id}><span className="project-status">{project.status}</span><span><b>{project.title}</b><small>{project.description || "No description"}</small></span><span>{project._count.documents} documents · {project._count.references} references</span><b>↗</b></Link>)}</section>
      </main>
    </div>
  );
}
