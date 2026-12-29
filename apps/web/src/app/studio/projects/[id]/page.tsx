"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Project = { id: string; title: string; description: string; status: string; documents: { id: string; title: string; contentType: string; status: string }[]; references: { id: string; title: string; authors: string }[] };

export default function ResearchProjectPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ project: Project }>(`/research/projects/${id}`)
      .then(({ project: item }) => setProject(item))
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : "Project could not be loaded."));
  }, [id]);
  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="projects" />
      <main className="workspace-main research-projects">
        <div className="workspace-topline"><span>RESEARCH WORKSPACE <b>/</b> PROJECT</span><Link href="/studio/projects">All projects ↗</Link></div>
        {error ? <div className="notice notice-error" role="alert">{error}</div> : !project ? <div className="page-loading">Opening project…</div> : <>
          <section className="research-project-heading"><span className="eyebrow">RESEARCH PROJECT / {project.status}</span><h1>{project.title}</h1><p>{project.description || "No project description yet."}</p></section>
          <section className="reference-entry"><div><span className="eyebrow">DOCUMENTS</span><h2>Active work</h2><p>Documents connected to this project remain in their normal editorial or research workflow.</p></div><div className="reference-table">{project.documents.length ? project.documents.map((document) => <article key={document.id}><span className="reference-number">{document.contentType.replaceAll("_", " ")}</span><div><h3><Link href={`/studio/articles/${document.id}`}>{document.title}</Link></h3><p>{document.status.replaceAll("_", " ")}</p></div></article>) : <div className="workspace-empty"><span>▤</span><div><b>No documents connected yet.</b><p>Create or edit a document and assign it to this project.</p></div></div>}</div></section>
          <section className="reference-entry"><div><span className="eyebrow">REFERENCES</span><h2>Evidence library</h2><p>References remain private unless they are explicitly included in a public document.</p></div><div className="reference-table">{project.references.length ? project.references.map((reference) => <article key={reference.id}><span className="reference-number">REF</span><div><h3>{reference.title}</h3><p>{reference.authors || "No author recorded"}</p></div></article>) : <div className="workspace-empty"><span>⌁</span><div><b>No references linked yet.</b><p>Add references from the private reference library.</p></div></div>}</div></section>
        </>}
      </main>
    </div>
  );
}
