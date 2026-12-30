"use client";

import Link from "next/link";
import { useState } from "react";
import { ArticleList } from "@/components/article-list";

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [contentType, setContentType] = useState("");
  const [since, setSince] = useState("");
  const items = [
    ["Research paper", "RESEARCH_PAPER"],
    ["Research note", "RESEARCH_NOTE"],
    ["Working paper", "WORKING_PAPER"],
    ["White paper", "WHITE_PAPER"],
    ["Technical report", "TECHNICAL_REPORT"],
    ["Policy brief", "POLICY_BRIEF"],
    ["Case study", "CASE_STUDY"],
    ["Dataset", "DATASET"],
    ["Literature review", "LITERATURE_REVIEW"],
    ["Review article", "REVIEW_ARTICLE"]
  ];
  return (
    <div className="public-page">
      <header className="research-discovery-hero">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> RESEARCH DISCOVERY</span>
          <h1>Find and follow<br /><em>ideas under examination.</em></h1>
          <p>Browse methods, findings, limitations and citations across published research and technical work.</p>
        </div>
        <div className="research-discovery-art" aria-hidden="true"><span>OPEN<br />KNOWLEDGE</span><i /><b>R</b></div>
      </header>
      <section className="research-discovery">
        <aside className="research-facets" aria-label="Research filters">
          <h2>Document type</h2>
          <button type="button" className={!contentType ? "selected" : ""} onClick={() => setContentType("")}>All research</button>
          {items.map(([label, value]) => <button type="button" className={contentType === value ? "selected" : ""} key={value} onClick={() => setContentType(value)}>{label}</button>)}
          <h2>Publication date</h2>
          <button type="button" className={!since ? "selected" : ""} onClick={() => setSince("")}>Any time</button>
          <button type="button" className={since === "30d" ? "selected" : ""} onClick={() => setSince("30d")}>Past 30 days</button>
          <button type="button" className={since === "365d" ? "selected" : ""} onClick={() => setSince("365d")}>Past year</button>
        </aside>
        <main className="research-results">
          <form className="research-search" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="research-search">Search research</label>
            <input id="research-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, abstract, author or keyword" />
            <button type="submit" className="button button-dark button-small">Search</button>
          </form>
          <div className="research-result-header"><div><span className="eyebrow"><span className="eyebrow-line" /> PUBLISHED DOCUMENTS</span><h2>{contentType ? items.find((item) => item[1] === contentType)?.[0] : "All research"}</h2></div><Link href="/documentation/research">How research appears ↗</Link></div>
          <ArticleList search={query.trim()} contentType={contentType || undefined} since={since || undefined} />
        </main>
      </section>
    </div>
  );
}
