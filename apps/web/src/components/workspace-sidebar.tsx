"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

type WorkspaceSidebarProps = {
  active?: string;
  editorial?: boolean;
};

export function WorkspaceSidebar({ active = "overview", editorial = false }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const links = editorial
    ? [
        { id: "overview", label: "Research studio", href: "/studio", icon: "◫" },
        { id: "editorial", label: "Submissions", href: "/editorial", icon: "☷" }
      ]
    : [
        { id: "overview", label: "Overview", href: "/studio", icon: "◫" },
        { id: "search", label: "Private search", href: "/studio/search", icon: "⌕" },
        { id: "investigations", label: "Investigations", href: "/studio/investigations", icon: "⌕" },
        { id: "projects", label: "Research projects", href: "/studio/projects", icon: "◫" },
        { id: "sources", label: "Sources", href: "/studio/sources", icon: "⌁" },
        { id: "documents", label: "Documents", href: "/studio/documents", icon: "▤" },
        { id: "references", label: "References", href: "/studio/references", icon: "⌁" },
        { id: "notes", label: "Research notes", href: "/studio/notes", icon: "▧" },
        { id: "timeline", label: "Timeline", href: "/studio/timeline", icon: "◷" },
        { id: "articles", label: "Articles", href: "/studio/articles", icon: "▤" },
        { id: "white-papers", label: "White papers", href: "/studio/white-papers", icon: "▤" },
        { id: "research-papers", label: "Research papers", href: "/studio/research-papers", icon: "▤" },
        { id: "research-notes", label: "Research notes", href: "/studio/research-notes", icon: "▧" },
        { id: "working-papers", label: "Working papers", href: "/studio/working-papers", icon: "▤" },
        { id: "technical-reports", label: "Technical reports", href: "/studio/technical-reports", icon: "▤" },
        { id: "research-briefs", label: "Research briefs", href: "/studio/research-briefs", icon: "▤" },
        { id: "policy-briefs", label: "Policy briefs", href: "/studio/policy-briefs", icon: "▤" },
        { id: "case-studies", label: "Case studies", href: "/studio/case-studies", icon: "▤" },
        { id: "datasets", label: "Datasets", href: "/studio/datasets", icon: "▤" },
        { id: "literature-reviews", label: "Literature reviews", href: "/studio/literature-reviews", icon: "▤" },
        { id: "review-articles", label: "Review articles", href: "/studio/review-articles", icon: "▤" },
        { id: "submissions", label: "Submissions", href: "/studio/submissions", icon: "☷" },
        { id: "editorial", label: "Editorial desk", href: "/editorial/submissions", icon: "☷" }
      ];

  return (
    <aside className="workspace-sidebar" aria-label={editorial ? "Editorial navigation" : "Workspace navigation"}>
      <Link href="/studio" className="workspace-logo" aria-label="Thanatos workspace home">
        <span>T</span> THANATOS
      </Link>
      <div className="workspace-label">{editorial ? "EDITORIAL" : "WORKSPACE"}</div>
      <nav className="workspace-nav">
        {links.map((link) => (
          <Link
            key={link.id}
            className={active === link.id || (link.href === pathname) ? "workspace-nav-active" : ""}
            href={link.href}
          >
            <span aria-hidden="true">{link.icon}</span> {link.label}
          </Link>
        ))}
      </nav>
      <div className="sidebar-security">
        <span aria-hidden="true">◇</span>
        <b>{editorial ? "Editorial boundaries" : "Private by default"}</b>
        <p>{editorial ? "Submissions share only the article. Private investigations stay with the journalist." : "Investigations and notes are visible only to you and authorized collaborators."}</p>
      </div>
      <div className="sidebar-user">
        <span className="avatar" aria-hidden="true">{user?.name.slice(0, 1).toUpperCase() || "T"}</span>
        <span><b>{user?.name || "Thanatos user"}</b><small>{user?.username ? `@${user.username}` : "Private workspace"}</small></span>
        <Link href="/settings" aria-label="Account settings">↗</Link>
      </div>
    </aside>
  );
}
