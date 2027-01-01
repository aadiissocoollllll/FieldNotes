"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

export type DocsNavItem = {
  label: string;
  href: string;
};

export type DocsNavGroup = {
  title: string;
  items: DocsNavItem[];
};

export const defaultDocsNavGroups: DocsNavGroup[] = [
  {
    title: "Platform & Core Guides",
    items: [
      { label: "Documentation home", href: "/docs" },
      { label: "Platform overview", href: "/overview" },
      { label: "Getting started (10 steps)", href: "/docs/getting-started" },
      { label: "User handbook (17 chapters)", href: "/docs/tutorials" },
      { label: "Publishing lifecycle", href: "/docs/tutorials/publishing" },
      { label: "Account & security", href: "/docs/account" },
      { label: "Troubleshooting", href: "/docs/troubleshooting" }
    ]
  },
  {
    title: "Workflow References",
    items: [
      { label: "Research workspaces", href: "/documentation/workspaces" },
      { label: "Documents & drafts", href: "/documentation/documents" },
      { label: "White-paper guide", href: "/documentation/white-papers" },
      { label: "Research collections", href: "/documentation/research-collections" },
      { label: "Writing editor", href: "/documentation/editor" },
      { label: "References & citations", href: "/documentation/references" },
      { label: "Direct messaging", href: "/documentation/messaging" },
      { label: "Contact support", href: "/documentation/contact-support" }
    ]
  },
  {
    title: "Standards & Theory",
    items: [
      { label: "Editorial standards", href: "/editorial-standards" },
      { label: "Theory & essays", href: "/theory" },
      { label: "Research environment", href: "/research" },
      { label: "Public editorial", href: "/editorial" }
    ]
  },
  {
    title: "Developers",
    items: [
      { label: "Developer portal", href: "/developers" },
      { label: "API reference", href: "/developers/api" },
      { label: "API authentication", href: "/developers/authentication" },
      { label: "Pagination & errors", href: "/developers/api/errors" },
      { label: "Rate limits & security", href: "/developers/security" }
    ]
  },
  {
    title: "Trust & Legal (Draft)",
    items: [
      { label: "Trust centre", href: "/trust" },
      { label: "Terms of service", href: "/legal/terms" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Research integrity", href: "/legal/research-integrity" },
      { label: "Security disclosure", href: "/legal/security" }
    ]
  }
];

export type TocItem = {
  id: string;
  label: string;
};

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function DocsShell({
  eyebrow,
  title,
  lede,
  breadcrumbs,
  toc = [],
  meta = [],
  statusBanner,
  prev,
  next,
  navGroups = defaultDocsNavGroups,
  children
}: {
  eyebrow: string;
  title: string;
  lede: string;
  breadcrumbs: BreadcrumbItem[];
  toc?: TocItem[];
  meta?: { label: string; value: string }[];
  statusBanner?: string;
  prev?: DocsNavItem;
  next?: DocsNavItem;
  navGroups?: DocsNavGroup[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [filter, setFilter] = useState("");

  const filteredGroups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return navGroups;
    return navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.toLowerCase().includes(q) || item.href.toLowerCase().includes(q))
      }))
      .filter((group) => group.items.length > 0);
  }, [filter, navGroups]);

  return (
    <div className="t-docs-shell">
      <aside className="t-docs-sidebar" aria-label="Documentation navigation">
        <div className="t-docs-search">
          <label htmlFor="docs-sidebar-search">Filter navigation</label>
          <input
            id="docs-sidebar-search"
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Search guides…"
          />
        </div>
        {filteredGroups.map((group) => (
          <nav className="t-docs-nav-group" key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={pathname === item.href ? "is-active" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        {filteredGroups.length === 0 && (
          <p className="t-mono" style={{ color: "var(--t-ink-muted)" }}>No matching guides.</p>
        )}
      </aside>

      <div className={toc.length > 0 ? "t-docs-body-wrap" : "t-docs-body-wrap t-no-toc"}>
        <article className="t-docs-main">
          <details className="t-docs-mobile-nav">
            <summary>Documentation menu</summary>
            <div style={{ marginTop: "0.75rem" }}>
              {navGroups.map((group) => (
                <div className="t-docs-nav-group" key={group.title}>
                  <h2>{group.title}</h2>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className={pathname === item.href ? "is-active" : undefined}>
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>

          <nav className="t-breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>

          <header className="t-doc-header">
            <span className="t-eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p className="t-doc-lede">{lede}</p>
            {statusBanner && (
              <div className="t-doc-status-banner" role="note">
                {statusBanner}
              </div>
            )}
            {meta.length > 0 && (
              <dl className="t-doc-meta">
                {meta.map((entry) => (
                  <div key={entry.label}>
                    <dt>{entry.label}</dt>
                    <dd>{entry.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </header>

          {children}

          {(prev || next) && (
            <nav className="t-doc-pager" aria-label="Document pagination">
              {prev && (
                <Link href={prev.href}>
                  <span>← Previous</span>
                  <b>{prev.label}</b>
                </Link>
              )}
              {next && (
                <Link href={next.href} className="t-pager-next">
                  <span>Next →</span>
                  <b>{next.label}</b>
                </Link>
              )}
            </nav>
          )}
        </article>

        {toc.length > 0 && (
          <nav className="t-docs-toc" aria-label="On this page">
            <h2>On this page</h2>
            {toc.map((item) => (
              <a key={item.id} href={`#${item.id}`}>{item.label}</a>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
