"use client";

import Link from "next/link";
import { ArticleList } from "@/components/article-list";

const copy: Record<string, { eyebrow: string; title: string; description: string; label: string }> = {
  STORY: { eyebrow: "EDITORIAL", title: "Stories", description: "Reporting, narrative journalism and the work behind the public record.", label: "Latest stories" },
  ARTICLE: { eyebrow: "EDITORIAL", title: "Articles", description: "Reporting and commentary published for a general readership.", label: "Latest articles" },
  INVESTIGATION: { eyebrow: "INVESTIGATIONS", title: "Investigations", description: "Long-form reporting, evidence and accountable public-interest work.", label: "Latest investigations" },
  RESEARCH_PAPER: { eyebrow: "SCHOLARLY WORK", title: "Research papers", description: "Peer-ready research documents with methods, findings, limitations and references.", label: "Latest research papers" },
  RESEARCH_NOTE: { eyebrow: "WORKING RESEARCH", title: "Research notes", description: "Short public research documents, observations and open questions.", label: "Latest research notes" },
  WHITE_PAPER: { eyebrow: "FORMAL DOCUMENTS", title: "White papers", description: "Technical, institutional and policy documents with clear findings and recommendations.", label: "Latest white papers" },
  TECHNICAL_REPORT: { eyebrow: "TECHNICAL DOCUMENTS", title: "Technical reports", description: "System descriptions, implementation findings and formal technical documentation.", label: "Latest technical reports" },
  RESEARCH_BRIEF: { eyebrow: "CONCISE RESEARCH", title: "Research briefs", description: "Evidence-led summaries with key findings, implications and recommendations.", label: "Latest research briefs" },
  POLICY_BRIEF: { eyebrow: "POLICY DOCUMENTS", title: "Policy briefs", description: "Concise policy analysis, evidence, implications and recommendations.", label: "Latest policy briefs" },
  WORKING_PAPER: { eyebrow: "WORKING RESEARCH", title: "Working papers", description: "Versioned preliminary research with methods, findings, limitations and revision status.", label: "Latest working papers" },
  CASE_STUDY: { eyebrow: "EMPIRICAL DOCUMENTS", title: "Case studies", description: "Documented cases, context, evidence, findings and implications.", label: "Latest case studies" },
  DATASET: { eyebrow: "RESEARCH DATA", title: "Datasets", description: "Published research datasets with metadata, versions and access conditions.", label: "Latest datasets" },
  LITERATURE_REVIEW: { eyebrow: "SYSTEMATIC RESEARCH", title: "Literature reviews", description: "Structured reviews of prior work, research gaps and thematic synthesis.", label: "Latest literature reviews" },
  REVIEW_ARTICLE: { eyebrow: "SCHOLARLY REVIEW", title: "Review articles", description: "Critical reviews that compare and evaluate the current state of a field.", label: "Latest review articles" }
};

const guideByContentType: Record<keyof typeof copy, { href: string; label: string; description: string }> = {
  STORY: { href: "/documentation/publishing", label: "Publishing workflow", description: "How drafts move through submission, review, and publication." },
  ARTICLE: { href: "/documentation/publishing", label: "Publishing workflow", description: "How drafts move through submission, review, and publication." },
  INVESTIGATION: { href: "/documentation/workspaces", label: "Research workspace guide", description: "How private sources, notes, and timeline entries are organized." },
  RESEARCH_PAPER: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  RESEARCH_NOTE: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  WHITE_PAPER: { href: "/documentation/white-papers", label: "White-paper guide", description: "Create, save, preview, and manage a typed white-paper draft." },
  TECHNICAL_REPORT: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  RESEARCH_BRIEF: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  POLICY_BRIEF: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  WORKING_PAPER: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  CASE_STUDY: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  DATASET: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  LITERATURE_REVIEW: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." },
  REVIEW_ARTICLE: { href: "/documentation/research-collections", label: "Research document guide", description: "Document types, public visibility, and current collection limits." }
};

export function ContentDirectory({ contentType }: { contentType: keyof typeof copy }) {
  const item = copy[contentType];
  const guide = guideByContentType[contentType];
  const research = ["RESEARCH_PAPER", "RESEARCH_NOTE", "WHITE_PAPER", "TECHNICAL_REPORT", "RESEARCH_BRIEF", "POLICY_BRIEF", "WORKING_PAPER", "CASE_STUDY", "DATASET"].includes(contentType);
  return (
    <div className={`public-page ${research ? "content-directory-research" : "content-directory-editorial"}`}>
      <header className="public-page-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> {item.eyebrow}</span><h1>{item.title}</h1><p>{item.description}</p></div>
      </header>
      <section className="public-feed">
        <aside className="directory-guide" aria-label={`Guide for ${item.title}`}>
          <span className="eyebrow">READING GUIDE</span>
          <p>{guide.description}</p>
          <Link href={guide.href}>{guide.label}<span aria-hidden="true">↗</span></Link>
        </aside>
        <div className="feed-heading"><div><span className="eyebrow">PUBLISHED WORK</span><h2>{item.label}</h2></div><Link href="/search">Search THANATOS ↗</Link></div>
        <ArticleList contentType={contentType} />
      </section>
    </div>
  );
}
