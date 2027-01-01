import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";

const STANDARDS = [
  { index: "01", title: "Accuracy & Primary Verification", body: "Claims should be verified against primary documents, direct records, or reliable corroborating sources. Unverified assertions must not be presented as settled fact, and every material number, date, or quotation should be traceable to its source." },
  { index: "02", title: "Attribution & Source Provenance", body: "Credit sources, prior scholarship, datasets, and contributors accurately. Public reference panels should expose only verifiable, disclosable provenance while keeping confidential identities protected inside private workspaces." },
  { index: "03", title: "Distinguishing Fact, Analysis & Opinion", body: "Readers must be able to tell reporting, empirical findings, interpretive analysis, and opinion apart. Assign accurate content types in Studio rather than labeling commentary or advocacy as research." },
  { index: "04", title: "Visibility of Uncertainty & Limitations", body: "Scope limits, missing data, methodological caveats, conflicting evidence, and unresolved questions belong inside the published document rather than being smoothed over for narrative polish." },
  { index: "05", title: "Originality & Anti-Plagiarism", body: "Publish original work or clearly attributed excerpts, datasets, and syntheses. Do not present copied, closely paraphrased, or unverified generated text as original reporting or research." },
  { index: "06", title: "Conflicts of Interest & Independence", body: "Authors and publications should disclose financial, institutional, professional, or personal interests that could reasonably affect—or appear to affect—editorial judgment or research framing." },
  { index: "07", title: "Right of Reply & Fairness", body: "When reporting or investigations make adverse factual assertions about identifiable individuals or institutions, publications should seek comment in good faith and reflect substantive responses fairly." },
  { index: "08", title: "Corrections, Updates & Retractions", body: "Material errors should be addressed with timestamped correction notices (`FACTUAL`, `CLARIFICATION`, `UPDATED_INFORMATION`, `TYPOGRAPHICAL`, `RETRACTION`) explaining what changed and why. Prior snapshots stay preserved in revision history." },
  { index: "09", title: "Privacy, Consent & Harm Reduction", body: "Before transferring material from a private investigation into a public manuscript, authors and editors must evaluate consent, legal restrictions, personal safety, and genuine public interest." },
  { index: "10", title: "Data Integrity & Reproducibility", body: "Datasets, technical reports, and quantitative analyses should state collection periods, schemas, processing steps, exclusions, and licensing terms clearly so independent readers can scrutinize conclusions." },
  { index: "11", title: "Editorial Independence from Hosting", body: "Each independent publication sets its own editorial scope, review criteria, and publication decisions. Platform hosting never replaces masthead accountability." },
  { index: "12", title: "Responsible Media & AI-Assisted Work", body: "Images, charts, transcripts, and AI-assisted outputs require human verification prior to release. Publications should disclose material automated assistance in drafting, translation, or synthesis." },
  { index: "13", title: "Accountability & Open Escalation", body: "Readers should have clear paths to raise factual concerns with responsible authors or publications first, and operational/security issues via `/support/new` without disclosing confidential sources." }
];

export function EditorialStandardsView() {
  return (
    <div className="legal-shell">
      <aside className="legal-toc" aria-label="Standards contents">
        <h2>13 Standards</h2>
        {STANDARDS.map((item) => (
          <a key={item.index} href={`#std-${item.index}`}>
            {item.index} · {item.title}
          </a>
        ))}
        <a href="#not-implied">What these do not imply</a>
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
            Thirteen editorial standards
          </h1>
          <p style={{ fontSize: "1.05rem", lineHeight: 1.7, color: "var(--fg-soft)" }}>
            THANATOS supplies research, editorial review, citation, and correction infrastructure. These standards articulate institutional expectations for responsible publishing without claiming automated verification.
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

        <section id="not-implied" className="legal-section">
          <div className="legal-section-head">
            <span className="legal-section-num">—</span>
            <h2>What these standards do not imply</h2>
          </div>
          <p>Publishing a document on THANATOS—or choosing a structured template such as Research Paper, White Paper, or Investigation—does not imply that the platform operator has independently fact-checked, legally cleared, peer-reviewed, or endorsed the claims inside that document.</p>
          <ul>
            <li>Workflow states (<code>DRAFT</code>, <code>APPROVED</code>, <code>PUBLISHED</code>) reflect editorial routing inside a publication, not external certification.</li>
            <li>Structured metadata fields assist reader scrutiny; they cannot guarantee the accuracy of user-entered content.</li>
            <li>Hosting does not substitute for institutional peer review, ethics board approval, or professional legal review.</li>
          </ul>
        </section>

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
