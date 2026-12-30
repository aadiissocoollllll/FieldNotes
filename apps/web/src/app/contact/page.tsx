import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "Contact categories for THANATOS; no unverified inboxes are published." };

export default function ContactPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> CONTACT</span><h1>Use the right channel.</h1><p>The operator must verify monitored addresses before public contact details can be published. No support inbox or response-time guarantee is implied here.</p></div></header>
      <section className="public-feed"><div className="principle-grid">
        <article><h3>General enquiries</h3><p>Await the operator’s published general support channel.</p></article>
        <article><h3>Technical support</h3><p>Use repository issues or the verified deployment support channel with no credentials or private source material.</p></article>
        <article><h3>Editorial and publication</h3><p>Contact the responsible publication for editorial decisions and publication policy.</p></article>
        <article><h3>Privacy and security</h3><p>Use the monitored channels listed in the privacy and security disclosures after legal/operator verification.</p></article>
        <article><h3>Copyright</h3><p>The designated copyright contact must be supplied before a notice procedure is published.</p></article>
        <article><h3>Accessibility</h3><p>Document barriers, route URL, assistive technology and steps attempted through the verified accessibility channel.</p></article>
      </div></section>
    </main>
  );
}
