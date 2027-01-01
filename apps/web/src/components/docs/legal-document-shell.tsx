import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

export type LegalDocSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDocument = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  version: string;
  lastUpdated: string;
  status: string;
  operatorNote: string;
  sections: LegalDocSection[];
  related: { label: string; href: string }[];
};

function hasLeadingNumber(heading: string): boolean {
  return /^\d+\./.test(heading.trim());
}

export function LegalDocumentShell({ doc }: { doc: LegalDocument }) {
  return (
    <div className="legal-shell">
      <aside className="legal-toc" aria-label="Document contents">
        <h2>Contents</h2>
        {doc.sections.map((section, idx) => (
          <a key={section.heading} href={`#sec-${idx + 1}`}>
            {hasLeadingNumber(section.heading)
              ? section.heading
              : `${String(idx + 1).padStart(2, "0")} · ${section.heading}`}
          </a>
        ))}
        <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid var(--rule)" }}>
          <Link href="/legal" style={{ fontSize: "0.8rem", color: "var(--accent-red)" }}>
            ← All legal documents
          </Link>
        </div>
      </aside>

      <article style={{ minWidth: 0 }}>
        <Breadcrumbs items={[
          { label: "Home", href: "/" },
          { label: "Trust & Legal", href: "/trust" },
          { label: "Legal Centre", href: "/legal" },
          { label: doc.title }
        ]} />

        <div className="legal-draft-banner" role="note">
          <div>
            <strong>{doc.status}</strong> — {doc.operatorNote}
          </div>
        </div>

        <header>
          <span className="tn-eyebrow">{doc.category}</span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2rem, 3.8vw, 3.1rem)", fontWeight: 400, lineHeight: 1.06, margin: "0.65rem 0", textWrap: "balance" }}>
            {doc.title}
          </h1>
          <p style={{ fontSize: "1.05rem", lineHeight: 1.7, color: "var(--ink-soft)" }}>{doc.summary}</p>
          <dl className="legal-meta-grid">
            <div><dt>Status</dt><dd>{doc.status}</dd></div>
            <div><dt>Version</dt><dd>{doc.version}</dd></div>
            <div><dt>Updated</dt><dd>{doc.lastUpdated}</dd></div>
            <div><dt>Operator</dt><dd>Pending confirmation</dd></div>
          </dl>
        </header>

        {doc.sections.map((section, idx) => {
          const numbered = hasLeadingNumber(section.heading);
          return (
            <section key={section.heading} id={`sec-${idx + 1}`} className="legal-section">
              <div className="legal-section-head">
                {!numbered && (
                  <span className="legal-section-num">{String(idx + 1).padStart(2, "0")}</span>
                )}
                <h2>{section.heading}</h2>
              </div>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul>
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        {doc.related.length > 0 && (
          <nav className="legal-crosslinks" aria-label="Related documents">
            <h3>Related Governance &amp; Policies</h3>
            <div className="legal-crosslinks-grid">
              {doc.related.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span>{item.label}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </nav>
        )}
      </article>
    </div>
  );
}
