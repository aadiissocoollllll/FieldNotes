import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

const STANDARDS = [
  {
    index: "01",
    title: "Accuracy & Primary Verification",
    body: "Claims should be verified against primary documents, direct records, or reliable corroborating sources. Uncertainty and gaps in the evidence should remain explicit; unverified assertions must not be presented as settled fact."
  },
  {
    index: "02",
    title: "Attribution & Originality",
    body: "Credit sources, prior scholarship, datasets, and contributors accurately. Distinguish reporting, analysis, technical documentation, and opinion clearly. Do not present copied or unverified generated material as original work."
  },
  {
    index: "03",
    title: "Conflicts of Interest & Independence",
    body: "Publications should disclose relevant financial, professional, institutional, or personal interests in accordance with their own published editorial policies."
  },
  {
    index: "04",
    title: "Corrections, Updates & Retractions",
    body: "Material errors should be addressed with timestamped correction notices explaining what changed and why. Previous versions remain preserved in revision history; retractions remain permanently visible in the public record."
  },
  {
    index: "05",
    title: "Privacy, Consent & Sensitive Material",
    body: "Before moving material from a private investigation into a public manuscript, authors and editors must assess consent, safety, privacy, and public interest. Unselected sources and private notes remain isolated by default."
  },
  {
    index: "06",
    title: "Media, Data & AI-Assisted Work",
    body: "Photographs, datasets, charts, and AI-assisted outputs require human verification prior to publication. Publications should adopt explicit disclosure standards for automated assistance."
  }
];

export function EditorialStandardsView() {
  return (
    <div className="legal-shell">
      <aside className="legal-toc" aria-label="Standards contents">
        <h2>Standards</h2>
        {STANDARDS.map((item) => (
          <a key={item.index} href={`#std-${item.index}`}>
            {item.index} · {item.title}
          </a>
        ))}
        <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <Link href="/trust" style={{ fontSize: "0.8rem", color: "var(--accent-signal)" }}>← Trust Centre</Link>
          <Link href="/legal/research-integrity" style={{ fontSize: "0.8rem", color: "var(--fg-soft)" }}>Research integrity ↗</Link>
          <Link href="/legal/ai-policy" style={{ fontSize: "0.8rem", color: "var(--fg-soft)" }}>AI policy ↗</Link>
        </div>
      </aside>

      <article>
        <Breadcrumbs items={[
          { label: "Home", href: "/" },
          { label: "Trust & Legal", href: "/trust" },
          { label: "Editorial Standards" }
        ]} />

        <div className="legal-draft-banner" role="note">
          <strong>Status: Draft — pending operator confirmation</strong> — Platform governance baseline. Independent publications remain responsible for their own editorial enforcement.
        </div>

        <header>
          <span className="tn-eyebrow">Editorial Governance</span>
          <h1 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "clamp(2.2rem, 4.2vw, 3.3rem)", fontWeight: 400, lineHeight: 1.05, margin: "0.6rem 0" }}>
            Editorial standards
          </h1>
          <p style={{ fontSize: "1.05rem", lineHeight: 1.7, color: "var(--fg-soft)" }}>
            THANATOS supplies research, editorial review, citation, and correction infrastructure. It does not declare every hosted publication fact-checked or peer-reviewed.
          </p>
        </header>

        {STANDARDS.map((item) => (
          <section key={item.index} id={`std-${item.index}`} className="legal-section">
            <div className="legal-section-head">
              <span className="legal-section-num">{item.index}</span>
              <h2>{item.title}</h2>
            </div>
            <p>{item.body}</p>
          </section>
        ))}

        <nav className="legal-crosslinks" aria-label="Related governance pages">
          <h3>Related Policies</h3>
          <div className="legal-crosslinks-grid">
            <Link href="/submission-guidelines"><span>Submission guidelines</span><span>↗</span></Link>
            <Link href="/author-guidelines"><span>Author guidelines</span><span>↗</span></Link>
            <Link href="/corrections-policy"><span>Corrections policy</span><span>↗</span></Link>
          </div>
        </nav>
      </article>
    </div>
  );
}
