"use client";

export type ProfileTabId = "documents" | "research" | "publications" | "about";

const TABS: { id: ProfileTabId; label: string }[] = [
  { id: "documents", label: "Documents" },
  { id: "research", label: "Research" },
  { id: "publications", label: "Publications" },
  { id: "about", label: "About" }
];

export function ProfileTabs({
  active,
  onChange
}: {
  active: ProfileTabId;
  onChange: (tab: ProfileTabId) => void;
}) {
  return (
    <div className="feed-tabs" role="tablist" aria-label="Author profile sections">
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
        </button>
      ))}
    </div>
  );
}
