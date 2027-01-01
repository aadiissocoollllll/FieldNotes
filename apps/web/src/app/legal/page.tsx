import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { legalCorpusList } from "@/config/legal-corpus";

export const metadata: Metadata = {
  title: "Legal and policy centre",
  description: "Draft legal, privacy, copyright, research integrity, security, and community policies for THANATOS."
};

export default function LegalCentrePage() {
  return (
    <main className="feed-shell" style={{ maxWidth: 1120 }}>
      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: "Trust & Legal", href: "/trust" },
        { label: "Legal Centre" }
      ]} />

      <div className="legal-draft-banner" role="note">
        <strong>Status: Draft — pending operator confirmation</strong> — Operator entity details, governing jurisdiction, and formal effective dates are not yet finalized. These documents have no contractual effect until formally adopted.
      </div>

      <header className="feed-header">
        <div>
          <span className="tn-eyebrow">Trust &amp; Legal</span>
          <h1>Legal &amp; policy centre</h1>
          <p>Complete draft governance corpus cross-linked with editorial standards, research integrity, and security disclosures.</p>
        </div>
        <Link href="/trust" className="tn-btn">Trust hub</Link>
      </header>

      <section aria-labelledby="legal-corpus-heading">
        <h2 id="legal-corpus-heading" className="sr-only">Draft policy documents</h2>
        <div className="trust-grid" aria-label="Legal documents">
          {legalCorpusList.map((doc) => (
            <Link key={doc.slug} href={`/legal/${doc.slug}`} className="trust-card">
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ink-muted)" }}>
                {doc.category}
              </div>
              <h3>{doc.title}</h3>
              <p>{doc.summary}</p>
              <span>Draft v{doc.version} ↗</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
