import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Authoritative product documentation, tutorials, account operations, troubleshooting, and governance references for THANATOS."
};

const primaryCards = [
  { index: "01", title: "Platform overview", href: "/overview", desc: "Problem statement, three-boundary architecture, capabilities, 8-step lifecycle, and development status." },
  { index: "02", title: "Getting started (10 steps)", href: "/docs/getting-started", desc: "Concrete end-to-end walkthrough from account verification to your first published record." },
  { index: "03", title: "User handbook (17 chapters)", href: "/docs/tutorials", desc: "Complete operational manual covering research, citations, editing, publications, reading, and messaging." },
  { index: "04", title: "Publishing lifecycle", href: "/docs/tutorials/publishing", desc: "9-stage state machine plus dedicated workflows for articles, investigations, papers, reports, white papers, and datasets." },
  { index: "05", title: "Account & security operations", href: "/docs/account", desc: "10 security-sensitive account operations with requirements, flow, confirmation, and failure handling." },
  { index: "06", title: "Troubleshooting matrix", href: "/docs/troubleshooting", desc: "Structured symptom → cause → resolution guide for authentication, studio, publishing, discovery, and deployment issues." }
];

const referenceCards = [
  { index: "07", title: "Research environment", href: "/research", desc: "All research formats, 8 reader questions, 12 metadata fields, and honest status framing." },
  { index: "08", title: "Public editorial environment", href: "/editorial", desc: "Seven editorial forms, seven responsibilities, and publication independence." },
  { index: "09", title: "Editorial standards (13)", href: "/standards/editorial", desc: "Full institutional standards governing verification, attribution, uncertainty, corrections, and AI." },
  { index: "10", title: "Theory & foundational essays", href: "/theory", desc: "Full-length essays examining provenance, editorial integrity, private research, and institutional responsibility." },
  { index: "11", title: "Developers & API reference", href: "/developers", desc: "Service architecture, /api/v1 resource groups, authentication, pagination, and error semantics." },
  { index: "12", title: "Trust & legal centre", href: "/trust", desc: "Transparency index linking all draft governance policies and operator confirmation notices." }
];

export default function DocsHomePage() {
  return (
    <DocsShell
      eyebrow="DOCUMENTATION HUB"
      title="Institutional documentation."
      lede="Precise, task-oriented guidance for every workflow in THANATOS. These manuals describe verified application behavior without fabricating SLAs, certifications, or unshipped capabilities."
      breadcrumbs={[{ label: "THANATOS", href: "/" }, { label: "Documentation" }]}
      toc={[
        { id: "core-manuals", label: "Core manuals" },
        { id: "principles", label: "Documentation principles" },
        { id: "environment-refs", label: "Environments & governance" },
        { id: "workflow-guides", label: "Task guides" }
      ]}
      meta={[
        { label: "Coverage", value: "User, Editorial, Security & API" },
        { label: "Canonical route", value: "/docs" },
        { label: "Legacy mirror", value: "/documentation" }
      ]}
      next={{ label: "Getting started (10 steps)", href: "/docs/getting-started" }}
    >
      <section className="t-doc-section" id="core-manuals">
        <span className="t-doc-section-index">01</span>
        <div>
          <h2>Core manuals</h2>
          <p>Start with the sequence below to understand how THANATOS works from initial account verification through long-term publication stewardship.</p>
          <div className="t-doc-card-grid">
            {primaryCards.map((card) => (
              <Link className="t-doc-card" href={card.href} key={card.href}>
                <span>{card.index}</span>
                <b>{card.title}</b>
                <small>{card.desc}</small>
                <code>{card.href}</code>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="t-doc-section" id="principles">
        <span className="t-doc-section-index">02</span>
        <div>
          <h2>Documentation principles</h2>
          <p>Every guide in this library adheres to five institutional rules:</p>
          <ul>
            <li><strong>Verify against implementation:</strong> Endpoint paths, parameters, cookies, and role checks reflect the live codebase in <code>apps/api</code> and <code>apps/web</code>.</li>
            <li><strong>Separate status from quality:</strong> Workflow states (<code>DRAFT</code>, <code>APPROVED</code>, <code>PUBLISHED</code>) and content types (<code>RESEARCH_PAPER</code>, <code>WHITE_PAPER</code>) are never framed as peer-review or endorsement claims.</li>
            <li><strong>Mark unknowns verbatim:</strong> Legal entities, jurisdictions, contact addresses, SLAs, and external provider commitments remain marked <em>Pending operator confirmation</em>.</li>
            <li><strong>Name boundaries explicitly:</strong> Application-level encryption at rest is distinguished from end-to-end encryption and anonymity guarantees.</li>
            <li><strong>Keep navigation resolvable:</strong> Every internal documentation link points to a live App Router route with light and dark theme parity.</li>
          </ul>
        </div>
      </section>

      <section className="t-doc-section" id="environment-refs">
        <span className="t-doc-section-index">03</span>
        <div>
          <h2>Environments, theory, and governance</h2>
          <div className="t-doc-card-grid">
            {referenceCards.map((card) => (
              <Link className="t-doc-card" href={card.href} key={card.href}>
                <span>{card.index}</span>
                <b>{card.title}</b>
                <small>{card.desc}</small>
                <code>{card.href}</code>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="t-doc-section" id="workflow-guides">
        <span className="t-doc-section-index">04</span>
        <div>
          <h2>Targeted workflow guides</h2>
          <p>Additional single-topic references are maintained under <code>/documentation/*</code>:</p>
          <div className="t-crosslinks-list">
            <Link href="/documentation/workspaces">Research workspaces</Link>
            <Link href="/documentation/documents">Documents &amp; drafts</Link>
            <Link href="/documentation/white-papers">White-paper guide</Link>
            <Link href="/documentation/research-collections">Research collections</Link>
            <Link href="/documentation/editor">Writing editor</Link>
            <Link href="/documentation/references">References</Link>
            <Link href="/documentation/citations">Citations</Link>
            <Link href="/documentation/publications">Publications</Link>
            <Link href="/documentation/messaging">Direct messaging</Link>
            <Link href="/documentation/contact-support">Support tickets</Link>
          </div>
        </div>
      </section>
    </DocsShell>
  );
}
