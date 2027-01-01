"use client";

export type FeedTabId = "for-you" | "following" | "latest" | "research" | "editorial";

const TABS: { id: FeedTabId; label: string }[] = [
  { id: "for-you", label: "For you" },
  { id: "following", label: "Following" },
  { id: "latest", label: "Latest" },
  { id: "research", label: "Research" },
  { id: "editorial", label: "Editorial" }
];

export function FeedTabs({
  active,
  onChange
}: {
  active: FeedTabId;
  onChange: (tab: FeedTabId) => void;
}) {
  return (
    <div className="feed-tabs" role="tablist" aria-label="Feed view">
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
