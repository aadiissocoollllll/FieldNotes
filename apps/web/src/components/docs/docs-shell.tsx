"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const DOC_GROUPS = [
  {
    title: "Start",
    links: [
      { label: "Documentation home", href: "/documentation" },
      { label: "Introduction", href: "/documentation/introduction" },
      { label: "Getting started", href: "/docs/getting-started" },
      { label: "Platform concepts", href: "/documentation/platform" },
      { label: "Changelog", href: "/changelog" }
    ]
  },
  {
    title: "Product & Studio",
    links: [
      { label: "Research workspaces", href: "/documentation/workspaces" },
      { label: "Writing editor", href: "/documentation/editor" },
      { label: "White papers", href: "/documentation/white-papers" },
      { label: "Publishing workflow", href: "/documentation/publishing" },
      { label: "Publications", href: "/documentation/publications" },
      { label: "Direct messaging", href: "/documentation/messaging" },
      { label: "Notifications", href: "/documentation/notifications" }
    ]
  },
  {
    title: "Governance & Tech",
    links: [
      { label: "Editorial standards", href: "/editorial-standards" },
      { label: "Theory essays", href: "/theory" },
      { label: "Trust & legal centre", href: "/trust" },
      { label: "Developer portal", href: "/developers" },
      { label: "Security", href: "/documentation/security" },
      { label: "Troubleshooting", href: "/documentation/troubleshooting" }
    ]
  }
];

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="docs-shell">
      <aside className="docs-shell-sidebar" aria-label="Documentation navigation">
        {DOC_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="docs-shell-group-label">{group.title}</p>
            <nav className="docs-shell-nav">
              {group.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={pathname === link.href ? "active" : ""}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </aside>
      <div style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}
