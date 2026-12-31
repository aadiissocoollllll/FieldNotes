"use client";

import Link from "next/link";
import { ArticleList } from "@/components/article-list";

const copy: Record<string, {
  eyebrow: string;
  title: string;
  description: string;
  label: string;
  guidance: { title: string; body: string }[];
}> = {
  STORY: { eyebrow: "EDITORIAL", title: "Stories", description: "Reporting, narrative journalism and the work behind the public record.", label: "Latest stories", guidance: [
    { title: "What appears here", body: "This directory contains public stories returned by the published-content API. Drafts, private investigations and unpublished submissions are not part of this public collection." },
    { title: "Read with context", body: "Use the byline, publication details, citations and any correction record shown with a story. A public reference is selected by its author; it is not a disclosure of the private reporting workspace." }
  ] },
  ARTICLE: { eyebrow: "EDITORIAL", title: "Articles", description: "Reporting and commentary published for a general readership.", label: "Latest articles", guidance: [
    { title: "A public editorial record", body: "Articles in this directory have been published and made available through public discovery. A saved draft or an item awaiting editorial review is not a published article." },
    { title: "Evaluate the work", body: "Read the article alongside its author attribution, publication context and disclosed references. Editorial publication is not, by itself, a claim of peer review or independent verification." }
  ] },
  INVESTIGATION: { eyebrow: "INVESTIGATIONS", title: "Investigations", description: "Published long-form reporting and public-interest work.", label: "Latest investigations", guidance: [
    { title: "Public work, not private case files", body: "This page lists published work categorized as an investigation. Private investigation workspaces, source records and notes remain behind authenticated membership checks." },
    { title: "Follow the public evidence", body: "Use the article's disclosed references and correction history to understand what readers can verify. Confidential material is not exposed simply because a related story is public." }
  ] },
  RESEARCH_PAPER: { eyebrow: "SCHOLARLY WORK", title: "Research papers", description: "Published research documents with available methods, findings, limitations and references.", label: "Latest research papers", guidance: [
    { title: "Interpret publication status carefully", body: "A research-paper document type describes how an author classified the work. It does not establish peer review, institutional approval, DOI registration or external indexing." },
    { title: "Assess the record", body: "Where supplied, examine the question, methods, evidence, limitations, author details and references. Availability of these fields varies by document." }
  ] },
  RESEARCH_NOTE: { eyebrow: "WORKING RESEARCH", title: "Research notes", description: "Short published research documents, observations and open questions.", label: "Latest research notes", guidance: [
    { title: "Concise records", body: "Research notes can communicate a bounded observation, methodological detail or open question. The label does not imply that the material has undergone formal review." },
    { title: "Preserve uncertainty", body: "Use the document's stated context, sources and limitations to distinguish an observation from a tested conclusion." }
  ] },
  WHITE_PAPER: { eyebrow: "FORMAL DOCUMENTS", title: "White papers", description: "Published technical, institutional and policy documents with stated findings or recommendations.", label: "Latest white papers", guidance: [
    { title: "Document type is not endorsement", body: "A white paper is a content category, not a certification. Publication does not imply THANATOS or an external body endorses the analysis or recommendations." },
    { title: "Check scope and evidence", body: "Look for the problem definition, evidence, assumptions, limitations and intended audience. Follow references to assess claims in their original context." }
  ] },
  TECHNICAL_REPORT: { eyebrow: "TECHNICAL DOCUMENTS", title: "Technical reports", description: "Published system descriptions, implementation findings and technical documentation.", label: "Latest technical reports", guidance: [
    { title: "Implementation context", body: "Technical reports may document a system, method, evaluation or deployment. The directory does not guarantee that a described system is available or maintained." },
    { title: "Review reproducibility", body: "Check the report date, version details, assumptions, test conditions and limitations before applying its findings to another environment." }
  ] },
  RESEARCH_BRIEF: { eyebrow: "CONCISE RESEARCH", title: "Research briefs", description: "Concise published summaries of evidence, findings and implications.", label: "Latest research briefs", guidance: [
    { title: "A short route into the evidence", body: "Research briefs condense a larger question into key findings and implications. They may omit detail that is necessary to reproduce or fully evaluate the underlying work." },
    { title: "Trace important claims", body: "Use the linked sources or related publication where available. Treat summaries as an entry point, not a substitute for underlying methods and data." }
  ] },
  POLICY_BRIEF: { eyebrow: "POLICY DOCUMENTS", title: "Policy briefs", description: "Published policy analysis connecting evidence, implications and recommendations.", label: "Latest policy briefs", guidance: [
    { title: "Separate analysis from recommendation", body: "A brief may combine evidence, interpretation and proposed action. Read those parts distinctly and note whose perspective or interests are represented." },
    { title: "Check applicability", body: "Policy context, jurisdiction and publication date matter. A recommendation should not be assumed to apply unchanged to a different place or time." }
  ] },
  WORKING_PAPER: { eyebrow: "WORKING RESEARCH", title: "Working papers", description: "Preliminary research documents with methods, findings, limitations and revision context where supplied.", label: "Latest working papers", guidance: [
    { title: "Preliminary work can change", body: "A working-paper label indicates document type, not a quality or review outcome. Findings and methods may be revised after publication." },
    { title: "Use the available version details", body: "Check the publication date, revision notes, references and any later version linked by the author before citing or relying on a result." }
  ] },
  CASE_STUDY: { eyebrow: "EMPIRICAL DOCUMENTS", title: "Case studies", description: "Published accounts of cases, context, evidence and implications.", label: "Latest case studies", guidance: [
    { title: "Read the case boundary", body: "A case study describes a bounded context. Its observations do not automatically generalize to a broader population or different setting." },
    { title: "Consider consent and privacy", body: "Review how people, organizations and sensitive details are represented. Do not infer consent or authorization from the fact that a document is public." }
  ] },
  DATASET: { eyebrow: "RESEARCH DATA", title: "Datasets", description: "Published dataset records with available metadata, versions and access details.", label: "Latest datasets", guidance: [
    { title: "Metadata is not the data file", body: "A public dataset record may describe data without providing a downloadable data asset. Access depends on what the author has actually published." },
    { title: "Review reuse conditions", body: "Before reuse, check provenance, collection date, version, limitations, license and any stated privacy or access restrictions." }
  ] },
  LITERATURE_REVIEW: { eyebrow: "SYSTEMATIC RESEARCH", title: "Literature reviews", description: "Published syntheses of prior work, research gaps and thematic findings.", label: "Latest literature reviews", guidance: [
    { title: "Understand the review method", body: "A review's scope depends on its databases, search terms, inclusion criteria and date range. The document type alone does not mean the review is systematic." },
    { title: "Follow the cited studies", body: "Use the references to assess how primary studies support the synthesis and whether later evidence may change the conclusions." }
  ] },
  REVIEW_ARTICLE: { eyebrow: "SCHOLARLY REVIEW", title: "Review articles", description: "Published critical comparisons of research and developments in a field.", label: "Latest review articles", guidance: [
    { title: "Synthesis and evaluation", body: "Review articles interpret and compare prior work rather than necessarily presenting new primary data. Their conclusions depend on the included literature and review approach." },
    { title: "Check the source literature", body: "Consult the cited studies, publication dates and stated limitations before treating a review as a complete or current account of a field." }
  ] }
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
        <div><h1>{item.title}</h1><p>{item.description}</p></div>
      </header>
      <section className="public-feed">
        {contentType === "WHITE_PAPER" && <section className="white-paper-path" aria-labelledby="white-paper-path-title">
          <div className="white-paper-path-intro">
            <h2 id="white-paper-path-title">From evidence to a publishable document</h2>
            <p>Build a clear argument, make its evidence traceable, and move the draft through an authorized editorial workflow.</p>
          </div>
          <div className="white-paper-path-steps">
            <article><span>01</span><h3>Define the question</h3><p>Set the problem, scope, audience and assumptions before drawing conclusions.</p></article>
            <article><span>02</span><h3>Show the reasoning</h3><p>Explain methods, evidence, analysis, findings and material limitations.</p></article>
            <article><span>03</span><h3>Verify the record</h3><p>Preview the rendered document, check citations and confirm the saved version.</p></article>
            <article><span>04</span><h3>Submit for review</h3><p>Send the draft to an authorized publication and follow its editorial decision.</p></article>
          </div>
          <div className="white-paper-path-actions">
            <Link className="button button-dark" href="/studio/white-papers">Open white-paper drafts <span aria-hidden="true">↗</span></Link>
            <Link className="button button-outline" href="/documentation/white-papers">Read the writing and publishing guide <span aria-hidden="true">↗</span></Link>
          </div>
        </section>}
        {contentType !== "WHITE_PAPER" && <aside className="directory-guide" aria-label={`Guide for ${item.title}`}>
          <p>{guide.description}</p>
          <Link href={guide.href}>{guide.label}<span aria-hidden="true">↗</span></Link>
        </aside>}
        <section className="directory-context-grid" aria-label={`${item.title} collection guidance`}>
          {item.guidance.map((section) => (
            <article key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </article>
          ))}
        </section>
        <div className="feed-heading"><h2>{item.label}</h2><Link href="/search">Search THANATOS ↗</Link></div>
        <ArticleList contentType={contentType} />
      </section>
    </div>
  );
}
