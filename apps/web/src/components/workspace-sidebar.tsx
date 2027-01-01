"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

type WorkspaceSidebarProps = {
  active?: string;
  editorial?: boolean;
};

type SidebarGroup = {
  title: string;
  links: { id: string; label: string; href: string; icon: string }[];
};

const WORKSPACE_GROUPS: SidebarGroup[] = [
  {
    title: "Workspace",
    links: [
      { id: "overview", label: "Studio overview", href: "/studio", icon: "◫" },
      { id: "following", label: "Your feed", href: "/following", icon: "◈" },
      { id: "messages", label: "Messages", href: "/messages", icon: "✉" },
      { id: "notifications", label: "Notifications", href: "/notifications", icon: "◎" },
      { id: "bookmarks", label: "Saved list", href: "/bookmarks", icon: "□" }
    ]
  },
  {
    title: "Private Research",
    links: [
      { id: "search", label: "Private search", href: "/studio/search", icon: "⌕" },
      { id: "investigations", label: "Investigations", href: "/studio/investigations", icon: "◇" },
      { id: "projects", label: "Research projects", href: "/studio/projects", icon: "◫" },
      { id: "sources", label: "Sources", href: "/studio/sources", icon: "⌁" },
      { id: "references", label: "References", href: "/studio/references", icon: "§" },
      { id: "notes", label: "Notes", href: "/studio/notes", icon: "▧" },
      { id: "timeline", label: "Timeline", href: "/studio/timeline", icon: "◷" }
    ]
  },
  {
    title: "Publishing",
    links: [
      { id: "documents", label: "All documents", href: "/studio/documents", icon: "▤" },
      { id: "articles", label: "Articles", href: "/studio/articles", icon: "▤" },
      { id: "research-papers", label: "Research papers", href: "/studio/research-papers", icon: "▤" },
      { id: "white-papers", label: "White papers", href: "/studio/white-papers", icon: "▤" },
      { id: "technical-reports", label: "Technical reports", href: "/studio/technical-reports", icon: "▤" },
      { id: "datasets", label: "Datasets", href: "/studio/datasets", icon: "▤" }
    ]
  },
  {
    title: "Editorial",
    links: [
      { id: "submissions", label: "My submissions", href: "/studio/submissions", icon: "☷" },
      { id: "editorial", label: "Editorial desk", href: "/editorial-desk", icon: "⊞" },
      { id: "publications", label: "Publications", href: "/publications", icon: "⌂" }
    ]
  }
];

const EDITORIAL_GROUPS: SidebarGroup[] = [
  {
    title: "Editorial",
    links: [
      { id: "editorial", label: "Review queue", href: "/editorial-desk", icon: "⊞" },
      { id: "submissions", label: "My submissions", href: "/studio/submissions", icon: "☷" },
      { id: "publications", label: "Publications", href: "/publications", icon: "⌂" }
    ]
  },
  {
    title: "Workspace",
    links: [
      { id: "overview", label: "Research studio", href: "/studio", icon: "◫" },
      { id: "messages", label: "Messages", href: "/messages", icon: "✉" },
      { id: "settings", label: "Settings", href: "/settings", icon: "⚙" }
    ]
  }
];

export function WorkspaceSidebar({ active = "overview", editorial = false }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = editorial ? EDITORIAL_GROUPS : WORKSPACE_GROUPS;

  return (
    <aside className="workspace-sidebar" aria-label={editorial ? "Editorial navigation" : "Workspace navigation"}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
        <Link href="/studio" className="workspace-logo" aria-label="THANATOS workspace home">
          <span>T</span> THANATOS
        </Link>
        <button
          type="button"
          className="tn-btn tn-btn-sm workspace-mobile-toggle"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? "Hide menu" : "Menu"}
        </button>
      </div>

      <div className={mobileOpen ? "workspace-sidebar-collapsible is-open" : "workspace-sidebar-collapsible"}>
        {groups.map((group) => (
          <div key={group.title} className="workspace-nav-group">
            <div className="workspace-nav-group-title">{group.title}</div>
            <nav className="workspace-nav" aria-label={group.title}>
              {group.links.map((link) => {
                const isActive = active === link.id || pathname === link.href;
                return (
                  <Link
                    key={link.id}
                    className={isActive ? "workspace-nav-active" : ""}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span aria-hidden="true">{link.icon}</span>
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        <div className="sidebar-security" style={{ marginTop: "1.5rem" }}>
          <span aria-hidden="true">◇</span>
          <b>{editorial ? "Editorial boundary" : "Private by default"}</b>
          <p>
            {editorial
              ? "Submissions share only the manuscript. Private investigations remain strictly with the author."
              : "Investigations, notes, and sources stay private unless explicitly published or linked."}
          </p>
        </div>

        <div className="sidebar-user">
          <span className="avatar" aria-hidden="true">{user?.name.slice(0, 1).toUpperCase() || "T"}</span>
          <span>
            <b>{user?.name || "THANATOS user"}</b>
            <small>{user?.username ? `@${user.username}` : "Private workspace"}</small>
          </span>
          <Link href="/settings" aria-label="Account settings" title="Settings">↗</Link>
        </div>
      </div>
    </aside>
  );
}
