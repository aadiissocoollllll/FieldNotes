"use client";

export type StudioTemplate = {
  id: string;
  contentType: string;
  label: string;
  summary: string;
  titlePlaceholder: string;
  metadata: Record<string, string | string[]>;
};

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: "research-paper",
    contentType: "RESEARCH_PAPER",
    label: "Research paper",
    summary: "Abstract, research question, methodology, findings, limitations",
    titlePlaceholder: "Untitled research paper",
    metadata: { abstract: "", keywords: [], researchQuestion: "", methodology: "", findings: "", limitations: "" }
  },
  {
    id: "research-note",
    contentType: "RESEARCH_NOTE",
    label: "Research note",
    summary: "Observation, evidence, analysis, implications",
    titlePlaceholder: "Untitled research note",
    metadata: { researchQuestion: "", context: "", observation: "", evidence: "", analysis: "", implications: "", limitations: "" }
  },
  {
    id: "investigation",
    contentType: "INVESTIGATION",
    label: "Investigation",
    summary: "Lead, findings, evidence, open questions, conclusion",
    titlePlaceholder: "Untitled investigation",
    metadata: { lead: "", findings: "", evidence: "", questions: "", conclusion: "" }
  },
  {
    id: "editorial-article",
    contentType: "ARTICLE",
    label: "Editorial article",
    summary: "Introduction, reporting body, conclusion",
    titlePlaceholder: "Untitled article",
    metadata: { introduction: "", body: "", conclusion: "" }
  },
  {
    id: "technical-report",
    contentType: "TECHNICAL_REPORT",
    label: "Technical report",
    summary: "Executive summary, scope, methodology, evaluation",
    titlePlaceholder: "Untitled technical report",
    metadata: { executiveSummary: "", scope: "", requirements: "", methodology: "", findings: "", evaluation: "", recommendations: "" }
  },
  {
    id: "white-paper",
    contentType: "WHITE_PAPER",
    label: "White paper",
    summary: "Problem statement, context, analysis, recommendations",
    titlePlaceholder: "Untitled white paper",
    metadata: { executiveSummary: "", problemStatement: "", context: "", analysis: "", findings: "", recommendations: "", limitations: "" }
  },
  {
    id: "dataset",
    contentType: "DATASET",
    label: "Dataset",
    summary: "Purpose, fields, coverage, quality notes, license",
    titlePlaceholder: "Untitled dataset",
    metadata: { abstract: "", purpose: "", methodology: "", fields: "", coverage: "", format: "", qualityNotes: "", accessConditions: "", license: "" }
  }
];

export function TemplatesMenu({
  onSelect,
  disabled
}: {
  onSelect: (template: StudioTemplate) => void;
  disabled?: boolean;
}) {
  return (
    <div className="studio-templates-bar" role="group" aria-label="Start from a template">
      <span style={{ fontFamily: "var(--font-technical)", fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--fg-muted)", marginRight: "0.25rem" }}>
        Templates:
      </span>
      {STUDIO_TEMPLATES.map((tpl) => (
        <button
          key={tpl.id}
          type="button"
          className="studio-template-btn"
          disabled={disabled}
          title={tpl.summary}
          onClick={() => onSelect(tpl)}
        >
          <strong>{tpl.label}</strong>
        </button>
      ))}
    </div>
  );
}
