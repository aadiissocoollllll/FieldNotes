import Link from "next/link";
import { DocsShell, type DocsNavGroup } from "@/components/docs-shell";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: { title: string; body: string; warn?: boolean };
};

export type LegalDocumentData = {
  slug: string;
  eyebrow: string;
  title: string;
  lede: string;
  version: string;
  lastUpdated: string;
  effectiveDate: string;
  operatorNote?: string;
  statusBanner?: string;
  sections: LegalSection[];
  crossLinks: { label: string; href: string }[];
};

const legalNavGroups: DocsNavGroup[] = [
  {
    title: "Transparency",
    items: [
      { label: "Trust & transparency centre", href: "/trust" },
      { label: "Legal index", href: "/legal" },
      { label: "Editorial standards", href: "/editorial-standards" }
    ]
  },
  {
    title: "Core Legal (Draft)",
    items: [
      { label: "Terms of service", href: "/legal/terms" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Cookie policy", href: "/legal/cookies" },
      { label: "Content policy", href: "/legal/content-policy" },
      { label: "Copyright policy", href: "/legal/copyright" }
    ]
  },
  {
    title: "Governance & Safety (Draft)",
    items: [
      { label: "Accessibility statement", href: "/legal/accessibility" },
      { label: "Research integrity charter", href: "/legal/research-integrity" },
      { label: "Data retention policy", href: "/legal/data-retention" },
      { label: "Security disclosure", href: "/legal/security" },
      { label: "Community guidelines", href: "/legal/community-guidelines" },
      { label: "AI policy", href: "/legal/ai-policy" }
    ]
  }
];

function hasLeadingNumber(title: string): boolean {
  return /^\d+\./.test(title.trim());
}

export function LegalDocumentShell({ doc }: { doc: LegalDocumentData }) {
  const toc = doc.sections.map((section, idx) => ({
    id: section.id,
    label: hasLeadingNumber(section.title)
      ? section.title
      : `${String(idx + 1).padStart(2, "0")}. ${section.title}`
  }));

  return (
    <DocsShell
      eyebrow={doc.eyebrow}
      title={doc.title}
      lede={doc.lede}
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Trust", href: "/trust" },
        { label: doc.title }
      ]}
      toc={toc}
      navGroups={legalNavGroups}
      statusBanner={doc.statusBanner ?? "Status: Draft — pending operator confirmation. Not effective as a binding agreement or formal legal notice until reviewed and adopted by the confirmed operator."}
      meta={[
        { label: "Status", value: "Draft — pending operator confirmation" },
        { label: "Version", value: doc.version },
        { label: "Last updated", value: doc.lastUpdated },
        { label: "Effective date", value: doc.effectiveDate }
      ]}
    >
      <div className="t-doc-sections">
        {doc.sections.map((section, idx) => {
          const numbered = hasLeadingNumber(section.title);
          return (
            <section className={numbered ? "t-doc-section t-doc-section-unindexed" : "t-doc-section"} id={section.id} key={section.id}>
              {!numbered && <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>}
              <div>
                <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}
              {section.callout && (
                <div className={section.callout.warn ? "t-callout t-callout-warn" : "t-callout"}>
                  <strong>{section.callout.title}</strong>
                  <p>{section.callout.body}</p>
                </div>
              )}
                </div>
              </section>
            );
          })}
      </div>

      <aside className="t-crosslinks" aria-label="Related governance documents">
        <h3>Related governance documents</h3>
        <div className="t-crosslinks-list">
          {doc.crossLinks.map((link) => (
            <Link key={link.href} href={link.href}>{link.label}</Link>
          ))}
        </div>
      </aside>
    </DocsShell>
  );
}
