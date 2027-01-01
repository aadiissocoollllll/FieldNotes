"use client";

import { useState } from "react";
import {
  DOCUMENT_TEMPLATES,
  EDITORIAL_TEMPLATES,
  RESEARCH_TEMPLATES,
  BLANK_DOCUMENT_TEMPLATE,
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
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | "editorial" | "research">("all");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const templates = compact ? DOCUMENT_TEMPLATES.slice(0, 6) : DOCUMENT_TEMPLATES;
  const visibleTemplates = templates.filter((template) => {
    const matchesCategory = category === "all" || template.group === category;
    const matchesQuery = !normalizedQuery || [
      template.label,
      template.description,
      template.badge,
      ...(template.sections || []).map((section) => `${section.title} ${section.guidance}`)
    ].join(" ").toLocaleLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });
  const groups = compact
    ? [{ title: "Quickstart templates", count: visibleTemplates.length, items: visibleTemplates }]
    : [
        { title: "Editorial", count: visibleTemplates.filter(({ group }) => group === "editorial").length, items: visibleTemplates.filter(({ group }) => group === "editorial") },
        { title: "Research", count: visibleTemplates.filter(({ group }) => group === "research").length, items: visibleTemplates.filter(({ group }) => group === "research") }
      ];
  const blankTemplate = BLANK_DOCUMENT_TEMPLATE;

  return (
    <div className="studio-template-library">
      {!compact && (
        <div className="studio-template-library-tools">
          <label className="studio-template-search">
            <span className="sr-only">Search writing templates</span>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a format or section"
            />
          </label>
          <div className="studio-template-filters" role="group" aria-label="Filter templates">
            {([
              ["all", `All ${DOCUMENT_TEMPLATES.length}`],
              ["editorial", `Editorial ${EDITORIAL_TEMPLATES.length}`],
              ["research", `Research ${RESEARCH_TEMPLATES.length}`]
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={category === value ? "active" : ""}
                aria-pressed={category === value}
                onClick={() => setCategory(value)}
              >
                {label}
              </button>
            ))}
          </div>
          {blankTemplate && (
            <button
              type="button"
              className="studio-blank-template"
              disabled={disabled || Boolean(creatingId)}
              onClick={() => onSelect(blankTemplate)}
            >
              <span><strong>Start blank</strong><small>No suggested sections, just a writing canvas.</small></span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}
      <div className="studio-template-groups" role="group" aria-label="Start from a document template">
        {groups.map((group) => (
          group.items.length > 0 && (
            <section key={group.title} className={`studio-template-group studio-template-group--${group.title.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className="studio-template-group-head">
                <span>{group.title}</span>
                <span>{group.count} {group.count === 1 ? "format" : "formats"}</span>
              </div>
              <div className="studio-template-grid">
                {group.items.map((tpl) => {
                  const isCreating = creatingId === tpl.id;
                  return (
                    <article
                      key={tpl.id}
                      className={`studio-template-card${disabled || creatingId ? " studio-template-card-disabled" : ""}`}
                    >
                      <div className="studio-template-card-top">
                        <span className="studio-template-icon" aria-hidden="true">{tpl.icon}</span>
                        <span className="tn-badge">{tpl.badge}</span>
                      </div>
                      <h4>{tpl.label}</h4>
                      <p>{tpl.description}</p>
                      <button
                        type="button"
                        className="studio-template-card-foot"
                        disabled={disabled || Boolean(creatingId)}
                        aria-label={`Create ${tpl.label} draft`}
                        onClick={() => onSelect(tpl)}
                      >
                        <span>{isCreating ? "Creating draft…" : "Use template"}</span>
                        <span aria-hidden="true">{isCreating ? "…" : "→"}</span>
                      </button>
                      {tpl.sections?.length ? (
                        <details className="studio-template-preview">
                          <summary>Suggested structure</summary>
                          <p className="studio-template-preview-note">All sections are optional. Remove or reorder them while writing.</p>
                          <ol>
                            {tpl.sections.map((section) => (
                              <li key={section.id}>
                                <span>{section.title}</span>
                                {section.guidance && <p>{section.guidance}</p>}
                              </li>
                            ))}
                          </ol>
                        </details>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>
          )
        ))}
        {visibleTemplates.length === 0 && (
          <div className="studio-template-empty" role="status">
            <strong>No formats found</strong>
            <span>Try another search or choose a different category.</span>
          </div>
        )}
      </div>
    </div>
  );
}
