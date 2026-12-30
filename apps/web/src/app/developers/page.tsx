import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Developer portal", description: "Current THANATOS API capabilities and implementation status." };

export default function DevelopersPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> DEVELOPERS / API STATUS</span><h1>Build against the <em>implemented API.</em></h1><p>The current API is application-facing under <code>/api/v1</code>. It is not a public SDK or webhook platform.</p></div></header>
      <section className="public-feed"><div className="documentation-link-grid">
        <Link href="/developers/quickstart"><b>Quick start</b><span>↗</span></Link>
        <Link href="/developers/authentication"><b>Authentication</b><span>↗</span></Link>
        <Link href="/developers/api"><b>API overview</b><span>↗</span></Link>
        <Link href="/developers/api/errors"><b>Error responses</b><span>↗</span></Link>
        <Link href="/developers/api/pagination"><b>Pagination</b><span>↗</span></Link>
        <Link href="/developers/rate-limits"><b>Rate limits</b><span>↗</span></Link>
        <Link href="/developers/security"><b>API security</b><span>↗</span></Link>
        <Link href="/developers/changelog"><b>Changelog</b><span>↗</span></Link>
      </div></section>
    </main>
  );
}
