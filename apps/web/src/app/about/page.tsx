import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About THANATOS", description: "About the research, evidence and knowledge platform." };

export default function AboutPage() {
  return (
    <main className="public-page">
      <header className="public-page-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> ABOUT THANATOS</span><h1>A platform built around <em>the work of understanding.</em></h1><p>THANATOS exists to bring research, writing, editorial work and publication into a more coherent environment. It is being developed around a simple idea: the quality of published knowledge depends on the quality of the work behind it.</p></div></header>
      <section className="principles-section"><div className="section-heading"><div><span className="eyebrow eyebrow-light">PRESENT SCOPE</span><h2>Research, evidence<br />and <em>knowledge.</em></h2></div><p>This does not replace universities, publishers, journals or professional editorial organizations. It is a software environment whose current capabilities are listed in the product documentation.</p></div><div className="principle-grid"><article><span className="principle-number">01</span><h3>For researchers</h3><p>Private workspaces support sources, notes and timeline records.</p></article><article><span className="principle-number">02</span><h3>For writers and editors</h3><p>Drafting and submission workflows connect authors to publication review.</p></article><article><span className="principle-number">03</span><h3>For readers</h3><p>Public discovery presents published work and clear author and publication context.</p></article></div></section>
      <section className="closing-cta"><div><h2>Read the record.<br /><em>Understand the work.</em></h2></div><Link className="button button-dark" href="/discover">Explore THANATOS <span>↗</span></Link></section>
    </main>
  );
}
