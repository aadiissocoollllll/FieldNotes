import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Legal and policy centre",
  description: "Draft legal, privacy, copyright, security and community policies for THANATOS."
};

const policies = [
  ["Terms of Service", "/legal/terms"],
  ["Privacy Policy", "/legal/privacy"],
  ["Cookie Policy", "/legal/cookies"],
  ["Content Policy", "/legal/content-policy"],
  ["Copyright", "/legal/copyright"],
  ["Accessibility", "/legal/accessibility"],
  ["Data Retention", "/legal/data-retention"],
  ["Security Disclosure", "/legal/security"],
  ["Community Guidelines", "/legal/community-guidelines"],
  ["AI Policy", "/legal/ai-policy"],
  ["Acceptable Use", "/legal/acceptable-use"],
  ["Third-Party Services", "/legal/third-party-services"],
  ["Disputes", "/legal/disputes"],
  ["Author Terms", "/legal/author-terms"],
  ["Publication Terms", "/legal/publication-terms"]
];

export default function LegalCentrePage() {
  return (
    <main className="information-page">
      <header className="information-header">
        <span className="eyebrow"><span className="eyebrow-line" /> TRUST & LEGAL</span>
        <h1>Legal and policy centre</h1>
        <p>Operator and legal review is still required. The documents below are drafts and have no contractual or policy effect until formally adopted.</p>
        <span className="information-status information-status-draft">All documents are drafts</span>
      </header>
      <section className="documentation-link-grid" aria-label="Legal documents">
        {policies.map(([title, href]) => <Link key={href} href={href}><b>{title}</b><span aria-hidden="true">Draft ↗</span></Link>)}
      </section>
    </main>
  );
}
