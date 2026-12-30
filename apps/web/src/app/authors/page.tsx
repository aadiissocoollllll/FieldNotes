import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Authors", description: "Find public author profiles through THANATOS search." };

export default function AuthorsPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PEOPLE / PUBLIC ATTRIBUTION</span><h1>Follow the people <em>behind the work.</em></h1><p>Public author profiles and their published work are searchable. No invented author records are shown here.</p></div></header>
      <section className="closing-cta"><div><span className="eyebrow"><span className="eyebrow-line" /> AUTHOR SEARCH</span><h2>Find a public profile.</h2></div><Link className="button button-dark" href="/search?type=authors">Search authors <span>↗</span></Link></section>
    </main>
  );
}
