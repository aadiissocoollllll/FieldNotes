"use client";

import {
  DOCUMENT_TEMPLATES,
  EDITORIAL_TEMPLATES,
  RESEARCH_TEMPLATES,
  type DocumentTemplate
} from "@/config/document-templates";

export type StudioTemplate = DocumentTemplate;
export const STUDIO_TEMPLATES: StudioTemplate[] = DOCUMENT_TEMPLATES;

export function TemplatesMenu({
  onSelect,
  disabled,
  creatingId,
  compact = false
}: {
  onSelect: (template: DocumentTemplate) => void;
  disabled?: boolean;
  creatingId?: string;
  compact?: boolean;
}) {
  const groups = compact
    ? [{ title: "Quickstart templates", count: DOCUMENT_TEMPLATES.slice(0, 6).length, items: DOCUMENT_TEMPLATES.slice(0, 6) }]
    : [
        { title: "Editorial templates", count: EDITORIAL_TEMPLATES.length, items: EDITORIAL_TEMPLATES },
        { title: "Research templates", count: RESEARCH_TEMPLATES.length, items: RESEARCH_TEMPLATES }
      ];

  return (
    <div className="studio-template-groups" role="group" aria-label="Start from a document template">
      {groups.map((group) => (
        <section key={group.title}>
          <div className="studio-template-group-head">
            <span>{group.title}</span>
            <span>{group.count} formats</span>
          </div>
          <div className="studio-template-grid">
            {group.items.map((tpl) => {
              const isCreating = creatingId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  className="studio-template-card"
                  disabled={disabled || Boolean(creatingId)}
                  aria-label={`Create ${tpl.label} draft`}
                  onClick={() => onSelect(tpl)}
                >
                  <div className="studio-template-card-top">
                    <span className="studio-template-icon" aria-hidden="true">{tpl.icon}</span>
                    <span className="tn-badge">{tpl.badge}</span>
                  </div>
                  <h4>{tpl.label}</h4>
                  <p>{tpl.description}</p>
                  <span className="studio-template-card-foot">
                    <span>{isCreating ? "Creating draft…" : "Use template"}</span>
                    <span aria-hidden="true">{isCreating ? "…" : "→"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
