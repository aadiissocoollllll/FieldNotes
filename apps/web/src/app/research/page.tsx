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

      <section className="tn-section-block tn-section-block-subtle">
        <div className="tn-section-inner">
          <div className="tn-section-head">
            <div>
              <span className="tn-eyebrow">RESEARCH FORMATS</span>
              <h2>Structured for scrutiny.</h2>
            </div>
            <p className="tn-section-lead">Every research template captures format-appropriate metadata so readers can inspect methods, limits, and provenance before relying on conclusions.</p>
          </div>
          <div className="tn-grid">
            {[
              ["01", "Research paper", "Abstract, keywords, question, methodology, findings, limitations, and references.", "/research-papers"],
              ["02", "Research note", "Bounded observations, dates, uncertainties, and open questions.", "/research-notes"],
              ["03", "Working paper", "Provisional research stating status, preliminary findings, and next steps.", "/working-papers"],
              ["04", "White paper", "Problem statement, approach, evaluation, recommendations, and trade-offs.", "/white-papers"],
              ["05", "Technical report", "System scope, reproducible methods, measured results, and failure modes.", "/technical-reports"],
              ["06", "Policy & research briefs", "Decision-oriented evidence synthesis, options, and recommendations.", "/policy-briefs"],
              ["07", "Case study", "Setting, case selection, narrative, outcomes, lessons, and generalizability limits.", "/case-studies"],
              ["08", "Dataset record", "Provenance, schema/fields, coverage, access conditions, license, and quality notes.", "/datasets"],
              ["09", "Literature & review articles", "Scope, search criteria, thematic synthesis, evaluation, and research gaps.", "/literature-reviews"]
            ].map(([num, title, desc, href]) => (
              <Link key={num} href={href} className="tn-card">
                <div className="tn-card-top"><span className="tn-card-num">{num}</span></div>
                <h3 className="tn-card-title">{title}</h3>
                <p className="tn-card-body">{desc}</p>
                <span className="tn-card-footer"><span>Browse directory</span><span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
          <div className="tn-callout" style={{ marginTop: "2rem" }}>
            <strong>Research is not a status label</strong>
            <p>Assigning a research content type structures metadata for reader examination; it does not certify peer review, replication, or institutional endorsement. Readers should weigh methods, cited sources, stated limitations, and revision history directly.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
