import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Mission", description: "THANATOS mission for research and responsible publication." };

export default function MissionPage() {
  return (
    <main className="public-page">
      <section className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> OUR MISSION</span><h1>Make knowledge easier to <em>develop, examine and share.</em></h1><p>THANATOS is being built around stronger research environments, more thoughtful publication and clearer boundaries between private work and public records.</p></div></section>
      <section className="manifesto"><blockquote>“The work behind a publication<br />should remain <em>connected to the record.</em>”</blockquote><div className="manifesto-bottom"><Link href="/overview">Platform overview ↗</Link><Link href="/approach">Our approach ↗</Link></div></section>
    </main>
  );
}
