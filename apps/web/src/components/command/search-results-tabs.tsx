"use client";

const TABS = [
  { id: "all", label: "All" },
  { id: "articles", label: "Documents" },
  { id: "authors", label: "Authors" },
  { id: "publications", label: "Publications" },
  { id: "topics", label: "Topics" }
] as const;

export type SearchTab = (typeof TABS)[number]["id"];

export function SearchResultsTabs({
  active,
  counts,
  onChange
}: {
  active: SearchTab;
  counts?: Partial<Record<SearchTab, number>>;
  onChange: (tab: SearchTab) => void;
}) {
  return (
    <div className="feed-tabs" role="tablist" aria-label="Search result types">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={active === tab.id ? "feed-tab active" : "feed-tab"}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {typeof counts?.[tab.id] === "number" && (
            <span style={{ marginLeft: "0.35rem", fontFamily: "var(--font-technical)", fontSize: "0.7rem", color: "var(--fg-muted)" }}>
              {counts[tab.id]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
