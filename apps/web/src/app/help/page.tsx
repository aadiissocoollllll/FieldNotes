"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const links = [
    ["Account and login", "/documentation/accounts", "Registration, verification, password reset"],
    ["Writing and editing", "/documentation/editor", "Formatting, autosave, preview"],
    ["Publishing", "/documentation/publishing", "Draft, submission, review and publication"],
    ["Research workspaces", "/documentation/workspaces", "Private sources, notes and timeline"],
    ["Privacy and security", "/documentation/privacy", "Public and private content boundaries"],
    ["Troubleshooting", "/documentation/troubleshooting", "Loading, login and publishing problems"],
    ["Profile and following", "/documentation/profiles", "Public profiles and follows"],
    ["Exports", "/documentation/exports", "Account and document export status"],
    ["Contact", "/contact", "Operator-verified support channels"]
  ];
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? links.filter((item) => item.join(" ").toLowerCase().includes(needle)) : links;
  }, [query]);
  return (
    <main className="public-page">
      <header className="help-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> HELP CENTRE</span><h1>What do you need to <em>do next?</em></h1></div><form className="help-search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="help-search">Search help</label><input id="help-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search account, publishing, workspace…" />
      </form></header>
      <section className="help-layout">
        <aside><h2>Browse by area</h2><nav>{filtered.map(([title, href]) => <Link href={href} key={href}>{title}<span>↗</span></Link>)}</nav></aside>
        <main><span className="eyebrow"><span className="eyebrow-line" /> RECOMMENDED GUIDES</span><div className="help-card-grid">{filtered.map(([title, href, description]) => <Link className="help-card" href={href} key={href}><span className="help-card-index">GUIDE</span><h2>{title}</h2><p>{description}</p><small>Read guide ↗</small></Link>)}</div>{filtered.length === 0 && <div className="empty-state"><h2>No matching guidance</h2><p>Try “login”, “publish”, “privacy” or “workspace”.</p></div>}</main>
      </section>
    </main>
  );
}
