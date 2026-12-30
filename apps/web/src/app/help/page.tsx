import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Help centre", description: "Troubleshooting and support guidance for THANATOS." };

export default function HelpPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> HELP CENTRE</span><h1>Find the next step.</h1><p>Use documentation for current workflows and the contact page for operator-verified support channels.</p></div></header>
      <section className="public-feed"><div className="documentation-link-grid">
        <Link href="/documentation/accounts"><b>Account and login</b><span>↗</span></Link>
        <Link href="/documentation/editor"><b>Writing and editing</b><span>↗</span></Link>
        <Link href="/documentation/publishing"><b>Publishing</b><span>↗</span></Link>
        <Link href="/documentation/workspaces"><b>Research workspaces</b><span>↗</span></Link>
        <Link href="/documentation/privacy"><b>Privacy and security</b><span>↗</span></Link>
        <Link href="/documentation/troubleshooting"><b>Troubleshooting</b><span>↗</span></Link>
        <Link href="/contact"><b>Contact</b><span>↗</span></Link>
      </div></section>
    </main>
  );
}
