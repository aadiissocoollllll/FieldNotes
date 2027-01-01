"use client";

import { useEffect } from "react";
import { editorialSections } from "@/config/editorial-sections";

export type FeedFilters = {
  topic: string;
  publication: string;
  section: string;
  since: string;
  q: string;
};

export function FilterDrawer({
  open,
  filters,
  topics,
  publications,
  onChange,
  onReset,
  onClose
}: {
  open: boolean;
  filters: FeedFilters;
  topics: { name: string; slug: string }[];
  publications: { name: string; slug: string }[];
  onChange: (next: FeedFilters) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="filter-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Filter feed"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="filter-drawer-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-editorial-display)", fontSize: "1.6rem", fontWeight: 400 }}>
            Filters
          </h2>
          <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={onClose} aria-label="Close filters">
            Close
          </button>
        </div>

        <label>
          Search
          <input
            type="search"
            value={filters.q}
            onChange={(event) => onChange({ ...filters, q: event.target.value })}
            placeholder="Keyword or headline"
          />
        </label>

        <label>
          Section
          <select
            value={filters.section}
            onChange={(event) => onChange({ ...filters, section: event.target.value })}
          >
            <option value="">All sections</option>
            {editorialSections.map((item) => (
              <option key={item.value} value={item.value}>{item.title}</option>
            ))}
          </select>
        </label>

        <label>
          Topic
          <select
            value={filters.topic}
            onChange={(event) => onChange({ ...filters, topic: event.target.value })}
          >
            <option value="">All topics</option>
            {topics.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </label>

        <label>
          Publication
          <select
            value={filters.publication}
            onChange={(event) => onChange({ ...filters, publication: event.target.value })}
          >
            <option value="">All publications</option>
            {publications.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </label>

        <label>
          Published
          <select
            value={filters.since}
            onChange={(event) => onChange({ ...filters, since: event.target.value })}
          >
            <option value="">Any time</option>
            <option value="7d">Past 7 days</option>
            <option value="30d">Past 30 days</option>
            <option value="365d">Past year</option>
          </select>
        </label>

        <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
          <button type="button" className="tn-btn" onClick={onReset} style={{ flex: 1 }}>Reset</button>
          <button type="button" className="tn-btn tn-btn-primary" onClick={onClose} style={{ flex: 1 }}>Apply</button>
        </div>
      </div>
    </div>
  );
}
