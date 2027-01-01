import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Trust, Governance & Safety",
  description: "Overview of THANATOS privacy boundaries, editorial standards, research integrity, security disclosure, and draft legal policies."
};

const PILLARS = [
  { title: "Editorial Standards", desc: "Verification, attribution, conflict disclosure, and permanent correction expectations.", href: "/editorial-standards", cta: "Read standards" },
  { title: "Research Integrity", desc: "Structured methodology metadata, bibliographies, and visible retraction records.", href: "/legal/research-integrity", cta: "Draft policy" },
  { title: "Privacy & Isolation", desc: "How private investigations, notes, sources, and encrypted messages stay isolated.", href: "/legal/privacy", cta: "Draft privacy notice" },
  { title: "Security Disclosure", desc: "Implemented safeguards (Helmet, encryption, rate limits, XSS sanitization) and reporting guidance.", href: "/legal/security", cta: "View disclosure" },
  { title: "Data Retention & Exports", desc: "Account data exports, session revocation, and deletion grace-period controls.", href: "/legal/data-retention", cta: "Draft schedule" },
  { title: "Legal & Policy Centre", desc: "All 16 draft legal, copyright, AI, community, and publication agreements.", href: "/legal", cta: "Browse all drafts" }
];

export default function TrustPage() {
  return (
    <main className="feed-shell" style={{ maxWidth: 1120 }}>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Trust & Governance" }]} />

      <div className="legal-draft-banner" role="note">
        <strong>Status: Draft — pending operator confirmation</strong> — THANATOS documents actual implemented safeguards honestly and does not claim third-party certifications or finalized legal agreements prior to operator confirmation.
      </div>

      <header className="feed-header">
        <div>
          <span className="tn-eyebrow">Trust Hub</span>
          <h1>Trust, governance &amp; safety</h1>
          <p>How private research stays separated from public publishing, and how legal, security, and editorial boundaries operate.</p>
        </div>
        <Link href="/settings" className="tn-btn">Account privacy settings</Link>
      </header>

      <section aria-labelledby="trust-pillars-heading">
        <h2 id="trust-pillars-heading" className="sr-only">Governance pillars</h2>
        <div className="trust-grid">
          {PILLARS.map((item) => (
            <Link key={item.href} href={item.href} className="trust-card">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span>{item.cta} ↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "2.5rem", padding: "1.5rem", border: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
        <span className="tn-eyebrow">Verification Honesty</span>
        <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.75rem", fontWeight: 400, margin: "0.5rem 0 0.75rem" }}>
          What THANATOS guarantees vs. what publications govern
        </h2>
        <p style={{ lineHeight: 1.7, color: "var(--fg-soft)", maxWidth: "70ch", margin: 0 }}>
          THANATOS provides the technical boundary between private workspaces and public records, encrypted storage for sensitive text, versioned corrections, and role-based editorial queues. Independent publications remain responsible for fact-checking, peer review, legal compliance, and editorial decisions for work published under their masthead.
        </p>
      </section>
    </main>
  );
}
