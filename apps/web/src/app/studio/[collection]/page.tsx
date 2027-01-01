import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioCollection, type StudioCollectionConfig } from "@/components/studio-collection";

const collections: Record<string, StudioCollectionConfig> = {
  "white-papers": {
    contentType: "WHITE_PAPER",
    title: "White papers",
    description: "Formal research, technical and policy documents in your private collection."
  },
  "research-papers": {
    contentType: "RESEARCH_PAPER",
    title: "Research papers",
    description: "Research manuscripts with abstracts, methods, findings and references."
  },
  "research-notes": {
    contentType: "RESEARCH_NOTE",
    title: "Research notes",
    description: "Short research records, observations and open questions."
  },
  "working-papers": {
    contentType: "WORKING_PAPER",
    title: "Working papers",
    description: "Preliminary research drafts and revisions."
  },
  "technical-reports": {
    contentType: "TECHNICAL_REPORT",
    title: "Technical reports",
    description: "Technical methods, system context, findings and recommendations."
  },
  "research-briefs": {
    contentType: "RESEARCH_BRIEF",
    title: "Research briefs",
    description: "Concise evidence-led research summaries."
  },
  "policy-briefs": {
    contentType: "POLICY_BRIEF",
    title: "Policy briefs",
    description: "Evidence, options and recommendations for policy questions."
  },
  "case-studies": {
    contentType: "CASE_STUDY",
    title: "Case studies",
    description: "Documented cases, approaches, evidence and outcomes."
  },
  datasets: {
    contentType: "DATASET",
    title: "Datasets",
    description: "Dataset records, methodology, coverage and access conditions."
  },
  "literature-reviews": {
    contentType: "LITERATURE_REVIEW",
    title: "Literature reviews",
    description: "Structured reviews of prior work, evidence and research gaps."
  },
  "review-articles": {
    contentType: "REVIEW_ARTICLE",
    title: "Review articles",
    description: "Critical comparisons and evaluations of research in a field."
  }
};

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const { collection } = await params;
  const config = collections[collection];
  return config ? { title: `${config.title} — Studio`, description: config.description } : {};
}

export default async function StudioCollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const config = collections[collection];
  if (!config) notFound();
  return <StudioCollection collection={collection} config={config} />;
}
