import Link from "next/link";
import Image from "next/image";
import { ArticleList } from "@/components/article-list";
import { PublicationList } from "@/components/publication-list";
import { TopicsDirectory } from "@/components/topics-directory";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> RESEARCH · EVIDENCE · KNOWLEDGE · PUBLISHING <span className="eyebrow-index">THE INFRASTRUCTURE OF CONSIDERED KNOWLEDGE</span></div>
          <h1>Research the question.<br />Preserve the <em>record.</em></h1>
          <p className="hero-intro">THANATOS brings private research workspaces, editorial publishing, scholarly documents and connected knowledge into one environment — designed around the work that happens before, during and after publication.</p>
          <div className="hero-actions">
            <Link href="/overview" className="button button-lime">Explore the platform <span>↗</span></Link>
            <Link href="/docs" className="button button-ghost">Read the documentation <span>→</span></Link>
          </div>
          <div className="hero-proof"><span>PRIVATE RESEARCH <b>·</b> PUBLIC RECORD</span></div>
        </div>
        <div className="hero-art" aria-label="The record, kept whole">
          <Image
            src="/images/hero.jpg"
            alt="An editorial research desk: manuscript pages, source notes and a bound record laid out in ordered relation."
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="hero-art-img"
          />
          <div className="hero-art-scrim" aria-hidden="true" />
          <div className="map-note note-top"><span>FIG. 01</span><b>The record, kept whole.</b></div>
          <div className="map-note note-bottom"><span>RESEARCH PRIVATELY</span><b>Publish transparently.</b></div>
          <span className="art-coordinates">SOURCE RECORD<br />PUBLIC REFERENCE</span>
        </div>
        <div className="hero-bottom"><span>01 — THE WORKSPACE</span><span>02 — THE PUBLICATION</span><span>SCROLL TO EXPLORE <b>↓</b></span></div>
      </section>
      <section className="intro-strip">
        <span className="section-index">THANATOS / 001</span>
        <p>Knowledge does not begin at publication.<br /><em>It begins with a question.</em></p>
        <span className="intro-note">From the first source<br />to the lasting record.</span>
      </section>
      <section className="principles-section">
        <div className="section-heading"><div><span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> ONE ENVIRONMENT · DISTINCT STAGES</span><h2>From the first question<br />to the <em>lasting record.</em></h2></div><p>Research, source material, editorial work and publication often exist in disconnected environments. THANATOS treats them as connected stages of a single process — while keeping private work and public knowledge distinct.</p></div>
        <div className="principle-grid">
          <article><span className="principle-number">01</span><span className="principle-icon">⌕</span><h3>Investigate<br />with intention.</h3><p>Gather sources, preserve notes, and connect the evidence without losing sight of where it came from.</p><Link href="/research">Explore research <b>↗</b></Link></article>
          <article><span className="principle-number">02</span><span className="principle-icon">⌁</span><h3>Build on<br />what you know.</h3><p>Draft alongside your research. Trace each claim to its source and carry your strongest work forward.</p><Link href="/docs/tutorials">Read the tutorial <b>↗</b></Link></article>
          <article><span className="principle-number">03</span><span className="principle-icon">↗</span><h3>Publish with<br />transparency.</h3><p>Document corrections, maintain the record, and show readers how the work evolves.</p><Link href="/editorial">Editorial standards <b>↗</b></Link></article>
        </div>
      </section>
      <section className="home-editorial-section">
        <div className="home-editorial-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" /> EDITORIAL ENVIRONMENT</span><h2>Editorial work begins<br /><em>long before publication.</em></h2></div>
          <div><p>Reporting and editorial writing depend on inquiry, source evaluation, attribution, interpretation, revision and the judgment to distinguish what is known from what is merely asserted.</p><Link className="button button-outline" href="/editorial">Read the editorial environment <span>↗</span></Link></div>
        </div>
        <figure className="editorial-figure">
          <div className="editorial-figure-frame">
            <Image
              src="/images/editorial.jpg"
              alt="An editor's manuscript with margin notes, attributed sources and a tracked revision."
              fill
              sizes="(max-width: 1024px) 100vw, 100vw"
              className="editorial-figure-img"
            />
          </div>
          <figcaption className="figure-caption"><span className="figure-index">FIG. 02</span><span className="figure-label">Editorial responsibility</span><span className="figure-meta">ATTRIBUTION · VERIFICATION · CORRECTION</span></figcaption>
        </figure>
      </section>
      <section className="latest-section">
        <div className="latest-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> THE PUBLIC RECORD</span><h2>Stories worth<br /><em>staying with.</em></h2></div><Link className="button button-outline" href="/discover">All reporting <span>↗</span></Link></div>
        <ArticleList />
      </section>
      <section className="home-research-section">
        <div className="home-research-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" /> SCHOLARLY WORK</span><h2>Research, with<br /><em>room to examine.</em></h2></div>
          <div><p>Read documents with their methods, findings, limitations and references intact.</p><Link className="button button-outline" href="/research">Explore research <span>↗</span></Link></div>
        </div>
        <ArticleList contentType="RESEARCH_PAPER" />
        <figure className="research-figure">
          <div className="research-figure-frame">
            <Image
              src="/images/research.jpg"
              alt="A research paper laid open with abstract, methodology and a list of references visible."
              fill
              sizes="(max-width: 1024px) 100vw, 100vw"
              className="research-figure-img"
            />
          </div>
          <figcaption className="figure-caption"><span className="figure-index">FIG. 03</span><span className="figure-label">The document, in context</span><span className="figure-meta">ABSTRACT · METHOD · LIMITATIONS · REFERENCES</span></figcaption>
        </figure>
      </section>
      <section className="home-publications-section">
        <div className="home-publications-heading">
          <div><span className="eyebrow"><span className="eyebrow-line" /> INDEPENDENT VOICES</span><h2>Publications with<br /><em>something to say.</em></h2></div>
          <Link href="/publications">Explore all publications <span aria-hidden="true">↗</span></Link>
        </div>
        <PublicationList />
        <figure className="publications-figure">
          <div className="publications-figure-frame">
            <Image
              src="/images/publications.jpg"
              alt="A row of bound publication issues, each with its own masthead and volume number."
              fill
              sizes="(max-width: 1024px) 100vw, 100vw"
              className="publications-figure-img"
            />
          </div>
          <figcaption className="figure-caption"><span className="figure-index">FIG. 04</span><span className="figure-label">A continuing body of work</span><span className="figure-meta">AUTHORSHIP · SECTION · VOLUME</span></figcaption>
        </figure>
      </section>
      <section className="home-topics-section">
        <div><span className="eyebrow"><span className="eyebrow-line" /> FOLLOW A QUESTION</span><h2>Explore by topic.</h2></div>
        <div className="home-topic-links"><Link href="/topics">Browse all topics <span aria-hidden="true">↗</span></Link><Link className="all-topics-link" href="/sections">Browse editorial sections <span aria-hidden="true">↗</span></Link></div>
        <TopicsDirectory />
      </section>
      <section className="manifesto">
        <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> OUR POINT OF VIEW</span>
        <blockquote>“The work behind a story<br />should be <em>as trustworthy</em><br />as the story itself.”</blockquote>
        <div className="manifesto-bottom"><span>RESEARCH PRIVATELY.<br />PUBLISH TRANSPARENTLY.</span><span className="manifesto-mark">T<span>/</span>H</span><span>BUILT FOR CONSIDERED<br />KNOWLEDGE, EVERYWHERE.</span></div>
      </section>
      <section className="closing-cta"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT QUESTION STARTS HERE</span><h2>Make room for<br /><em>the whole record.</em></h2></div><Link className="button button-dark" href="/signin?create=1">Start your THANATOS <span>↗</span></Link></section>
    </>
  );
}