import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { productChangelog } from "@/config/changelog";

export const metadata: Metadata = {
  title: "Product Changelog",
  description: "Dated record of shipped features, hardened APIs, and design system releases in THANATOS."
};

export default function ChangelogPage() {
  return (
    <main className="changelog-page">
      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: "Platform", href: "/overview" },
        { label: "Changelog" }
      ]} />

      <header style={{ paddingBottom: "2rem" }}>
        <span className="tn-eyebrow">Release Ledger</span>
        <h1 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)", fontWeight: 400, lineHeight: 1.05, margin: "0.6rem 0" }}>
          Product changelog
        </h1>
        <p style={{ color: "var(--fg-soft)", fontSize: "1rem", lineHeight: 1.7, maxWidth: "60ch", margin: 0 }}>
          Dated record of capabilities actually shipped in this repository. No speculative roadmap claims or unimplemented placeholders.
        </p>
      </header>

      <div>
        {productChangelog.map((release) => (
          <article key={release.version} className="changelog-entry">
            <div className="changelog-date">
              <strong>v{release.version}</strong>
              <time dateTime={release.date}>{release.date}</time>
            </div>
            <div className="changelog-body">
              <h2>{release.title}</h2>
              <p>{release.summary}</p>
              <ul>
                {release.changes.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <Link href="/documentation" className="tn-btn tn-btn-primary">Read documentation</Link>
        <Link href="/discover" className="tn-btn">Explore Discover</Link>
      </div>
    </main>
  );
}
