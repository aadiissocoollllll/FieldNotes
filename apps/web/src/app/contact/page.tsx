import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact", description: "Contact categories for THANATOS; no unverified inboxes are published." };

export default function ContactPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> CONTACT</span><h1>Use the right channel.</h1><p>Account holders can open a private support ticket and keep its reference, status and replies together. Email delivery depends on operator configuration; no response-time guarantee is implied.</p><div className="contact-actions"><Link className="button button-dark" href="/support/new">Open a support request <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/help">Browse the Help Centre</Link></div></div></header>
      <section className="public-feed"><div className="principle-grid">
        <article><h3>Account and technical support</h3><p>Sign in to submit or track a support ticket. Choose the closest category and include the steps needed to reproduce the issue.</p></article>
        <article><h3>Editorial and publication</h3><p>Contact the responsible publication for editorial decisions and publication policy.</p></article>
        <article><h3>Privacy, security and copyright</h3><p>Choose the matching ticket category. Do not include passwords, recovery codes or confidential source identities. A formal legal notice process is not established until the operator verifies the relevant contact and policy.</p></article>
        <article><h3>Accessibility</h3><p>Describe the affected route, the task you attempted, your input method and any assistive technology involved. You can open an Accessibility-related support request.</p></article>
      </div></section>
      <section className="contact-support-note"><span className="eyebrow"><span className="eyebrow-line" /> RESPONSE STATUS</span><p>Submitting a ticket records it in your account. The ticket page reports whether email notifications are pending, sent, blocked or failed. A saved ticket does not by itself confirm that an email was delivered or that an operator has replied.</p></section>
    </main>
  );
}
