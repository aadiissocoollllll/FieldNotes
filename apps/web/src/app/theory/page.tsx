import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { theoryEssays } from "@/config/theory-essays";

export const metadata: Metadata = {
  title: "Theory & Architecture Essays",
  description: "Foundational essays on evidence separation, provenance, visible corrections, independent publications, and calm reading interfaces."
};

export default function TheoryPage() {
  return (
    <main className="theory-page">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Resources", href: "/documentation" }, { label: "Theory" }]} />
      <header className="theory-hero">
        <span className="tn-eyebrow">THANATOS / Theory Corpus</span>
        <h1>Infrastructure for the verifiable record.</h1>
        <p>
          Six short essays documenting the architectural and editorial principles behind THANATOS—why private inquiry is separated from public publishing, why corrections stay permanent, and why interfaces should recede behind evidence.
        </p>
      </header>

      <div className="theory-grid">
        <nav className="theory-index" aria-label="Essay index">
          {theoryEssays.map((essay) => (
            <Link key={essay.id} href={`/theory/${essay.slug}`}>
              <span>{essay.index} · {essay.readingTime}</span>
              {essay.title}
            </Link>
          ))}
          <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <Link href="/editorial-standards" style={{ borderLeft: 0, paddingLeft: 0, color: "var(--accent-signal)" }}>Editorial standards ↗</Link>
            <Link href="/documentation" style={{ borderLeft: 0, paddingLeft: 0 }}>Documentation ↗</Link>
            <Link href="/trust" style={{ borderLeft: 0, paddingLeft: 0 }}>Trust &amp; Legal ↗</Link>
          </div>
        </nav>

        <div>
          {theoryEssays.map((essay) => (
            <article key={essay.id} id={essay.id} className="theory-essay">
              <header>
                <span className="tn-eyebrow">Essay {essay.index} · {essay.readingTime}</span>
                <h2>{essay.title}</h2>
                <p style={{ margin: 0, color: "var(--fg-muted)", fontFamily: "var(--font-interface)", fontSize: "0.92rem" }}>
                  {essay.subtitle}
                </p>
              </header>
              <blockquote className="theory-essay-thesis">{essay.thesis}</blockquote>
              {essay.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <p style={{ marginTop: "1rem", fontFamily: "var(--font-technical)", fontSize: "0.75rem" }}>
                <Link href={`/theory/${essay.slug}`} style={{ color: "var(--accent-signal)" }}>
                  Open full essay &amp; chapter outline ↗
                </Link>
              </p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
