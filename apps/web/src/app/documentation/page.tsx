"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const groups = [
  {
    title: "Start",
    links: [
      ["Introduction", "/documentation/introduction"],
      ["Platform concepts", "/documentation/platform"],
      ["Accounts", "/documentation/accounts"],
      ["Identity and profiles", "/documentation/identity"],
      ["Getting started", "/getting-started"]
    ]
  },
  {
    title: "Research and writing",
    links: [
      ["Research workspaces", "/documentation/workspaces"],
      ["Documents", "/documentation/documents"],
      ["Research collections", "/documentation/research-collections"],
      ["White papers", "/documentation/white-papers"],
      ["Writing editor", "/documentation/editor"],
      ["Formatting", "/documentation/formatting"],
      ["References", "/documentation/references"],
      ["Citations", "/documentation/citations"]
    ]
  },
  {
    title: "Publishing and account",
    links: [
      ["Publishing", "/documentation/publishing"],
      ["Publications", "/documentation/publications"],
      ["Profiles", "/documentation/profiles"],
      ["Collaboration", "/documentation/collaboration"],
      ["Direct messaging", "/documentation/messaging"],
      ["Notifications", "/documentation/notifications"],
      ["Exports", "/documentation/exports"],
      ["Account management", "/documentation/account-management"],
      ["Contact support", "/documentation/contact-support"],
      ["Troubleshooting", "/documentation/troubleshooting"]
    ]
  },
  {
    title: "Privacy and security",
    links: [
      ["Privacy and permissions", "/documentation/privacy"],
      ["Security", "/documentation/security"],
      ["Developer portal", "/developers"],
      ["API overview", "/developers/api"]
    ]
  }
];

export default function DocumentationPage() {
  const [query, setQuery] = useState("");
  const filteredGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return groups;
    return groups.map((group) => ({
      ...group,
      links: group.links.filter(([label, href]) =>
        `${label} ${href}`.toLowerCase().includes(needle)
      )
    })).filter((group) => group.links.length > 0);
  }, [query]);

  return (
    <main className="documentation-page">
      <header className="documentation-hero">
        <span className="eyebrow"><span className="eyebrow-line" /> THANATOS / HELP & REFERENCE</span>
        <h1>Documentation</h1>
        <p>Task-oriented guidance for the workflows implemented in THANATOS.</p>
        <div className="documentation-search" role="search">
          <label htmlFor="documentation-search">Search documentation</label>
          <input id="documentation-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “private research”, “publishing”, or “OAuth”" />
        </div>
      </header>
      <div className="documentation-layout">
        <aside className="documentation-sidebar" aria-label="Documentation sections">
          {groups.map((group) => (
            <section key={group.title}>
              <h2>{group.title}</h2>
              <ul>{group.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
            </section>
          ))}
        </aside>
        <div className="documentation-content">
          {filteredGroups.length === 0 && <div className="empty-state"><h2>No matching documentation</h2><p>Try a broader term or browse the section links.</p></div>}
          {filteredGroups.map((group) => (
            <section className="documentation-link-grid" key={group.title}>
              <h2>{group.title}</h2>
              {group.links.map(([label, href]) => (
                <Link key={href} href={href}><b>{label}</b><span aria-hidden="true">↗</span></Link>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
