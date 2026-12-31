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

const groupDescriptions: Record<string, string> = {
  Start: "Understand the product boundaries, account setup, and the workspaces available today.",
  "Research and writing": "Guidance for investigations, source records, typed documents, and the shared writing editor.",
  "Publishing and account": "Follow the implemented article workflow and find account, collaboration, and support guidance.",
  "Privacy and security": "Read the implemented access controls and current API contract without assuming unshipped features."
};

const guideDescriptions: Record<string, string> = {
  "/documentation/introduction": "How private research connects to public work.",
  "/documentation/platform": "Research, editorial review, and public discovery.",
  "/documentation/accounts": "Registration, verification, recovery, and explicit provider linking.",
  "/documentation/identity": "Identity and profile behavior.",
  "/getting-started": "First steps for readers, authors, and researchers.",
  "/documentation/workspaces": "Membership, sources, notes, and timelines.",
  "/documentation/documents": "Create, organize, and reopen Studio work.",
  "/documentation/research-collections": "What each research document type means.",
  "/documentation/white-papers": "Structure, save, review, and publish a white-paper draft.",
  "/documentation/editor": "Formatting controls and save behavior.",
  "/documentation/formatting": "Structure readable documents and long-form work.",
  "/documentation/references": "Manage source records and selected references.",
  "/documentation/citations": "Document the evidence behind published claims.",
  "/documentation/publishing": "Draft, submit, review, and publish.",
  "/documentation/publications": "Publication pages, roles, and published work.",
  "/documentation/profiles": "Manage author identity and profile visibility.",
  "/documentation/collaboration": "Understand publication and workspace membership.",
  "/documentation/messaging": "Current availability and account-level controls.",
  "/documentation/notifications": "Notification settings and delivery boundaries.",
  "/documentation/exports": "Account data exports and their current limits.",
  "/documentation/account-management": "Profile, session, and account settings.",
  "/documentation/contact-support": "Open and follow a support request.",
  "/documentation/troubleshooting": "Diagnose common account and publishing issues.",
  "/documentation/privacy": "How private and public records are separated.",
  "/documentation/security": "Implemented protections and explicit limitations.",
  "/developers": "Start with the application-facing API surface.",
  "/developers/api": "Route groups, access requirements, and limits."
};

export default function DocumentationPage() {
  const [query, setQuery] = useState("");
  const filteredGroups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return groups;
    return groups.map((group) => ({
      ...group,
      links: group.links.filter(([label, href]) =>
        `${label} ${href} ${guideDescriptions[href] ?? ""}`.toLowerCase().includes(needle)
      )
    })).filter((group) => group.links.length > 0);
  }, [query]);
  const resultCount = filteredGroups.reduce((count, group) => count + group.links.length, 0);

  return (
    <main className="documentation-page">
      <header className="documentation-hero">
        <div className="documentation-hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> KNOWLEDGE BASE / FIELD GUIDE</span>
          <h1>Understand the work.<br /><em>Know the boundaries.</em></h1>
          <p>Practical product guidance and technical reference for the research, editorial, and publishing workflows implemented in THANATOS.</p>
        </div>
        <div className="documentation-hero-index" aria-label="Documentation scope">
          <span>REFERENCE SET / 01</span>
          <b>Product<br />&amp; platform</b>
          <span>Guides reflect current application behavior. Planned capabilities are identified—not implied.</span>
        </div>
        <div className="documentation-search" role="search">
          <label htmlFor="documentation-search">Search the documentation</label>
          <div>
            <span aria-hidden="true">⌕</span>
            <input
              id="documentation-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search workflows, permissions, document types…"
              aria-describedby="documentation-search-count"
            />
          </div>
          <p id="documentation-search-count" aria-live="polite">
            {query.trim() ? `${resultCount} ${resultCount === 1 ? "guide" : "guides"} found` : "Search by workflow, document type, or technical term."}
          </p>
        </div>
      </header>
      <section className="documentation-model" aria-labelledby="documentation-model-title">
        <div className="documentation-model-heading">
          <span className="eyebrow"><span className="eyebrow-line" /> THE PLATFORM MODEL</span>
          <h2 id="documentation-model-title">Three environments.<br /><em>One deliberate boundary.</em></h2>
          <p>Work moves forward through explicit choices. Private investigation material does not become public simply because an article is submitted or published.</p>
        </div>
        <div className="documentation-model-flow">
          <Link href="/documentation/workspaces"><span>01 / PRIVATE</span><b>Research workspace</b><small>Sources · notes · timeline</small></Link>
          <span className="documentation-model-connector" aria-hidden="true">→</span>
          <Link href="/documentation/publishing"><span>02 / EDITORIAL</span><b>Review workflow</b><small>Draft · submission · decision</small></Link>
          <span className="documentation-model-connector" aria-hidden="true">→</span>
          <Link href="/discover"><span>03 / PUBLIC</span><b>Published record</b><small>Articles · publications · corrections</small></Link>
        </div>
      </section>
      <div className="documentation-layout">
        <nav className="documentation-sidebar" aria-label="Documentation categories">
          <span className="documentation-sidebar-label">IN THIS REFERENCE</span>
          {filteredGroups.map((group) => (
            <a key={group.title} href={`#${group.title.toLowerCase().replaceAll(" ", "-")}`}>
              <span>{group.title}</span><small>{group.links.length.toString().padStart(2, "0")}</small>
            </a>
          ))}
          <Link className="documentation-sidebar-developers" href="/developers">Developer portal <span aria-hidden="true">↗</span></Link>
        </nav>
        <div className="documentation-content">
          {filteredGroups.length === 0 && (
            <div className="documentation-empty" role="status">
              <span className="eyebrow">NO MATCHING GUIDES</span>
              <h2>Try another term.</h2>
              <p>Search for a task such as “publish,” a document type such as “white paper,” or a technical topic such as “API.”</p>
              <button type="button" className="button button-outline" onClick={() => setQuery("")}>Clear search</button>
            </div>
          )}
          {filteredGroups.map((group) => (
            <section className="documentation-group" id={group.title.toLowerCase().replaceAll(" ", "-")} key={group.title}>
              <header>
                <div><span className="eyebrow">REFERENCE / {group.title.toUpperCase()}</span><h2>{group.title}</h2></div>
                <p>{groupDescriptions[group.title]}</p>
              </header>
              <div className="documentation-card-grid">
                {group.links.map(([label, href], index) => (
                  <Link className="documentation-card" key={href} href={href}>
                    <span className="documentation-card-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="documentation-card-copy"><b>{label}</b><small>{guideDescriptions[href] ?? "Read the current product guide."}</small><code>{href}</code></span>
                    <span className="documentation-card-arrow" aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <footer className="documentation-footnote">
        <span>DOCUMENTATION / STATUS</span>
        <p>This reference describes product behavior evidenced by the current application. It is not a service-level commitment, security certification, legal approval, or guarantee that external providers are configured.</p>
        <Link href="/features">Review feature availability <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
