"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { articleHref, authorHref, publicationHref, topicHref } from "@/lib/links";

type PaletteItem = {
  id: string;
  label: string;
  description: string;
  href: string;
  group: string;
  kind: string;
  authOnly?: boolean;
};

const QUICK_ROUTES: PaletteItem[] = [
  { id: "r-home", label: "Home", description: "Public institutional homepage", href: "/", group: "Navigate", kind: "Page" },
  { id: "r-discover", label: "Discover", description: "Browse all published work and filters", href: "/discover", group: "Navigate", kind: "Page" },
  { id: "r-following", label: "Your feed", description: "Multi-signal feed from followed voices", href: "/following", group: "Navigate", kind: "Feed", authOnly: true },
  { id: "r-research", label: "Research hub", description: "Papers, notes, technical reports & datasets", href: "/research", group: "Navigate", kind: "Page" },
  { id: "r-publications", label: "Publications", description: "Independent editorial & scholarly homes", href: "/publications", group: "Navigate", kind: "Page" },
  { id: "r-studio", label: "Research studio", description: "Private workspace & public drafts", href: "/studio", group: "Workspace", kind: "Studio", authOnly: true },
  { id: "r-new", label: "New document", description: "Start a draft or research paper in Studio", href: "/studio?create=article", group: "Workspace", kind: "Action", authOnly: true },
  { id: "r-editorial", label: "Editorial desk", description: "Review queue, assignments & approvals", href: "/editorial-desk", group: "Workspace", kind: "Desk", authOnly: true },
  { id: "r-messages", label: "Messages", description: "Private two-pane inbox", href: "/messages", group: "Workspace", kind: "Inbox", authOnly: true },
  { id: "r-notifications", label: "Notifications", description: "Follows, comments & editorial alerts", href: "/notifications", group: "Workspace", kind: "Alerts", authOnly: true },
  { id: "r-bookmarks", label: "Saved articles", description: "Your reading list", href: "/bookmarks", group: "Workspace", kind: "List", authOnly: true },
  { id: "r-settings", label: "Settings", description: "Account, security, privacy & exports", href: "/settings", group: "Workspace", kind: "Settings", authOnly: true },
  { id: "r-docs", label: "Documentation", description: "Authoritative manuals, workflows & API reference", href: "/docs", group: "Resources", kind: "Docs" },
  { id: "r-getting-started", label: "Getting started (10 steps)", description: "Quickstart onboarding from account to publication", href: "/docs/getting-started", group: "Resources", kind: "Guide" },
  { id: "r-tutorials", label: "User handbook (17 chapters)", description: "Complete operational manual for THANATOS", href: "/docs/tutorials", group: "Resources", kind: "Guide" },
  { id: "r-publishing-guide", label: "Publishing guide", description: "9 lifecycle stages and 7 format workflows", href: "/docs/tutorials/publishing", group: "Resources", kind: "Guide" },
  { id: "r-account-docs", label: "Account & security guide", description: "Verification, OAuth linking, sessions, and exports", href: "/docs/account", group: "Resources", kind: "Docs" },
  { id: "r-troubleshooting", label: "Troubleshooting", description: "Symptom, cause, and resolution matrix", href: "/docs/troubleshooting", group: "Resources", kind: "Help" },
  { id: "r-standards", label: "Editorial standards", description: "Governance and verification boundaries", href: "/standards/editorial", group: "Resources", kind: "Policy" },
  { id: "r-theory", label: "Theory essays", description: "Architecture of evidence and provenance", href: "/theory", group: "Resources", kind: "Theory" },
  { id: "r-trust", label: "Trust & legal centre", description: "Draft legal corpus and safety hub", href: "/trust", group: "Resources", kind: "Legal" },
  { id: "r-changelog", label: "Product changelog", description: "Dated shipped releases", href: "/changelog", group: "Resources", kind: "Log" },
  { id: "r-signin", label: "Sign in", description: "Open your THANATOS account", href: "/signin", group: "Account", kind: "Auth" }
];

type SearchPayload = {
  articles: { id: string; title: string; slug: string; contentType: string; author: { name: string }; publication: { slug: string; name: string } | null }[];
  authors: { name: string; username: string }[];
  publications: { name: string; slug: string; description: string }[];
  topics: { name: string; slug: string }[];
};

const RECENTS_KEY = "thanatos:palette-recents";

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<PaletteItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recents, setRecents] = useState<PaletteItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setRemote([]);
    setActiveIndex(0);
    try {
      const saved = localStorage.getItem(RECENTS_KEY);
      if (saved) setRecents(JSON.parse(saved) as PaletteItem[]);
    } catch {
      // ignore
    }
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemote([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      api<SearchPayload>(`/public/search?q=${encodeURIComponent(trimmed)}&type=all`, { signal: controller.signal })
        .then((data) => {
          const items: PaletteItem[] = [
            ...data.articles.slice(0, 5).map((a) => ({
              id: `art-${a.id}`,
              label: a.title,
              description: `${a.author.name}${a.publication ? ` · ${a.publication.name}` : ""}`,
              href: articleHref(a),
              group: "Documents",
              kind: a.contentType.replaceAll("_", " ")
            })),
            ...data.publications.slice(0, 4).map((p) => ({
              id: `pub-${p.slug}`,
              label: p.name,
              description: p.description || "Publication",
              href: publicationHref(p.slug),
              group: "Publications",
              kind: "Publication"
            })),
            ...data.authors.slice(0, 4).map((u) => ({
              id: `aut-${u.username}`,
              label: u.name,
              description: `@${u.username}`,
              href: authorHref(u.username),
              group: "Authors",
              kind: "Author"
            })),
            ...data.topics.slice(0, 4).map((t) => ({
              id: `top-${t.slug}`,
              label: t.name,
              description: "Explore topic",
              href: topicHref(t.slug),
              group: "Topics",
              kind: "Topic"
            }))
          ];
          setRemote(items);
          setActiveIndex(0);
        })
        .catch(() => {
          if (!controller.signal.aborted) setRemote([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allowedRoutes = QUICK_ROUTES.filter((item) => {
      if (item.authOnly && !user) return false;
      if (item.id === "r-signin" && user) return false;
      return true;
    });
    const matchedRoutes = q
      ? allowedRoutes.filter((item) => `${item.label} ${item.description} ${item.group}`.toLowerCase().includes(q))
      : allowedRoutes.slice(0, 10);

    const searchJump: PaletteItem[] = q
      ? [{
          id: "jump-search",
          label: `Search all for “${query.trim()}”`,
          description: "Open full search results page",
          href: `/search?q=${encodeURIComponent(query.trim())}`,
          group: "Search",
          kind: "Enter"
        }]
      : [];

    const recentGroup = !q && recents.length > 0
      ? recents.slice(0, 3).map((item) => ({ ...item, group: "Recent", id: `recent-${item.id}` }))
      : [];

    return [...searchJump, ...recentGroup, ...remote, ...matchedRoutes];
  }, [query, remote, recents, user]);

  function selectItem(item: PaletteItem) {
    try {
      const next = [item, ...recents.filter((r) => r.href !== item.href)].slice(0, 5);
      localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    onClose();
    router.push(item.href);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((idx) => (items.length ? (idx + 1) % items.length : 0));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((idx) => (items.length ? (idx - 1 + items.length) % items.length : 0));
      } else if (event.key === "Enter" && items[activeIndex]) {
        event.preventDefault();
        selectItem(items[activeIndex]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open) return null;

  let lastGroup = "";

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="cmd-dialog">
        <div className="cmd-input-row">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--fg-muted)" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Jump to a page, document, author, publication, or topic…"
            aria-label="Command search"
          />
          <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={onClose} aria-label="Close command palette">
            Esc
          </button>
        </div>
        <div className="cmd-results" role="listbox">
          {loading && (
            <div style={{ padding: "0.75rem", fontSize: "0.8rem", color: "var(--fg-muted)" }}>
              Searching THANATOS…
            </div>
          )}
          {items.length === 0 && !loading && (
            <div style={{ padding: "1.5rem", textAlign: "center", fontSize: "0.875rem", color: "var(--fg-muted)" }}>
              No matching pages or records for “{query}”.
            </div>
          )}
          {items.map((item, idx) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            return (
              <div key={item.id}>
                {showGroup && <div className="cmd-group-label">{item.group}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  className="cmd-item"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectItem(item)}
                >
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                  <span className="cmd-item-kind">{item.kind}</span>
                </button>
              </div>
            );
          })}
        </div>
        <div className="cmd-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
          <span>⌘K / Ctrl+K Toggle</span>
        </div>
      </div>
    </div>
  );
}
