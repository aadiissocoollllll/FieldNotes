import type { Metadata } from "next";
import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { FigurePlate } from "@/components/figure-plate";
import { LearnStrip } from "@/components/learn-strip";
import { PublicationList } from "@/components/publication-list";
import { TopicsDirectory } from "@/components/topics-directory";

export const metadata: Metadata = {
  title: { absolute: "THANATOS — Research, Editorial & Scholarly Publishing" },
  description: "Research the question. Preserve the record. Publish the knowledge."
};

const DOMAIN_INDEX = [
  { code: "01", title: "Platform", desc: "Private workspaces, editorial desks, and publishing workflows.", href: "/overview" },
  { code: "02", title: "Research", desc: "Papers, notes, white papers, technical reports, and datasets.", href: "/research" },
  { code: "03", title: "Publications", desc: "Independent editorial homes with mastheads, roles, and RSS.", href: "/publications" },
  { code: "04", title: "Resources", desc: "Documentation, handbook tutorials, standards, and legal drafts.", href: "/docs" }
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> RESEARCH, EDITORIAL &amp; PUBLISHING</span>
            <h1>Research deeply.<br />Publish <em>responsibly.</em></h1>
            <p className="hero-intro">Research the question. Preserve the record. Publish the knowledge. Gather sources privately, draft with structured templates, and publish with visible provenance.</p>
            <div className="hero-actions">
              <Link href="/discover" className="button button-lime">Explore the record <span>↗</span></Link>
              <Link href="/signin?create=1" className="button button-ghost">Start publishing <span>→</span></Link>
            </div>
          </div>
          <div style={{ width: "100%", maxWidth: 580, justifySelf: "end", position: "relative", zIndex: 2 }}>
            <FigurePlate
              src="/images/hero.jpg"
              alt="Architectural research archive and evidence workspace"
              figIndex="FIG. 01"
              caption="Private investigation to public record"
              meta="THANATOS / 001"
              overlayText="Provenance preserved"
              aspect="3/2"
              variant="hero"
              priority
            />
          </div>
        </div>
      </section>

      <section className="home-domains" aria-label="Platform domains">
        <div className="home-domains-grid">
          {DOMAIN_INDEX.map((domain) => (
            <Link key={domain.href} href={domain.href} className="home-domain-card">
              <span>{domain.code} / Domain</span>
              <strong>{domain.title}</strong>
              <small>{domain.desc}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-editorial-split">
        <div className="home-editorial-copy">
          <span className="tn-eyebrow">Editorial Architecture</span>
          <h2>Reporting is a process,<br />not a disposable post.</h2>
          <p>
            THANATOS separates confidential research from public publishing by design. Gather primary sources, maintain private timelines, collaborate inside editorial review queues, and publish permanent records with visible corrections.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <Link href="/editorial-standards" className="tn-btn tn-btn-primary">Editorial standards ↗</Link>
            <Link href="/theory" className="tn-btn">Read theory essays</Link>
          </div>
        </div>
        <FigurePlate
          src="/images/editorial.jpg"
          alt="Editorial desk and manuscript review process"
          figIndex="FIG. 02"
          caption="Editorial review & versioned correction record"
          meta="WORKFLOW"
          aspect="3/2"
          variant="editorial"
        />
      </section>

      <section className="home-discovery" aria-labelledby="home-discovery-title">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> SEARCH THE PUBLIC RECORD</span>
          <h2 id="home-discovery-title">Find work by <em>question, field or publication.</em></h2>
        </div>
        <form action="/search" className="home-discovery-search">
          <label className="sr-only" htmlFor="home-search">Search THANATOS</label>
          <input id="home-search" name="q" type="search" placeholder="Search articles, research, topics or authors" />
          <button type="submit" className="button button-dark">Search <span aria-hidden="true">↗</span></button>
        </form>
        <nav className="home-discovery-links" aria-label="Popular discovery paths">
          <Link href="/research">Research papers</Link>
          <Link href="/publications">Publications</Link>
          <Link href="/topics">Topics</Link>
          <Link href="/authors">Authors</Link>
        </nav>
      </section>

      <section className="principles-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> WORKFLOW ARCHITECTURE</span>
            <h2>From the first lead<br />to the <em>lasting record.</em></h2>
          </div>
          <p>Research tools and publishing, connected by design. Your confidential workspace stays yours. Your published work stands on its own.</p>
        </div>
        <div className="principle-grid">
          <article>
            <div className="tn-card-top">
              <span className="principle-number">01</span>
              <span className="principle-icon" aria-hidden="true">⌕</span>
            </div>
            <h3>Investigate with intention.</h3>
            <p>Gather sources, preserve notes, and connect the evidence without losing sight of where it came from.</p>
            <Link href="/signin?create=1">Open your studio <b>↗</b></Link>
          </article>
          <article>
            <div className="tn-card-top">
              <span className="principle-number">02</span>
              <span className="principle-icon" aria-hidden="true">⌁</span>
            </div>
            <h3>Build on what you know.</h3>
            <p>Draft alongside your research using structured templates. Trace each claim to its source and carry your strongest work forward.</p>
            <Link href="/signin?create=1">Write a document <b>↗</b></Link>
          </article>
          <article>
            <div className="tn-card-top">
              <span className="principle-number">03</span>
              <span className="principle-icon" aria-hidden="true">↗</span>
            </div>
            <h3>Publish with transparency.</h3>
            <p>Collaborate with editors, document corrections, and show readers how the record evolves over time.</p>
            <Link href="/discover">Read the public record <b>↗</b></Link>
          </article>
        </div>
      </section>

      <LearnStrip />

      <section className="latest-section">
        <div className="latest-heading">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" /> THE PUBLIC RECORD</span>
            <h2>Reporting worth<br /><em>staying with.</em></h2>
          </div>
          <Link className="button button-outline" href="/discover">All reporting <span>↗</span></Link>
        </div>
        <ArticleList contentType="ARTICLE" />
      </section>

      <section className="home-research-section">
        <div className="home-research-heading">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" /> SCHOLARLY WORK</span>
            <h2>Research, with<br /><em>room to examine.</em></h2>
          </div>
          <div>
            <p>Read documents with their methods, findings, limitations and references intact.</p>
            <Link className="button button-outline" href="/research">Explore research <span>↗</span></Link>
          </div>
        </div>
        <ArticleList contentType="RESEARCH_PAPER" />
        <div className="home-plate-band">
          <FigurePlate
            src="/images/research.jpg"
            alt="Research documents, bibliography, and structured datasets"
            figIndex="FIG. 03"
            caption="Scholarly documents with BibTeX, RIS & APA citation export"
            meta="RESEARCH"
            aspect="16/9"
            variant="research"
          />
        </div>
      </section>

      <section className="home-publications-section">
        <div className="home-publications-heading">
          <div>
            <span className="eyebrow"><span className="eyebrow-line" /> INDEPENDENT VOICES</span>
            <h2>Publications with<br /><em>something to say.</em></h2>
          </div>
          <Link href="/publications">Explore all publications <span aria-hidden="true">↗</span></Link>
        </div>
        <PublicationList />
        <div className="home-plate-band">
          <FigurePlate
            src="/images/publications.jpg"
            alt="Independent publications and editorial mastheads"
            figIndex="FIG. 04"
            caption="Independent publications retaining distinct editorial identity"
            meta="PUBLICATIONS"
            aspect="16/9"
            variant="publications"
          />
        </div>
      </section>

      <section className="home-topics-section">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> FOLLOW A QUESTION</span>
          <h2>Explore by topic.</h2>
        </div>
        <div className="home-topic-links">
          <Link href="/topics">Browse all topics <span aria-hidden="true">↗</span></Link>
          <Link className="all-topics-link" href="/sections">Browse editorial sections <span aria-hidden="true">↗</span></Link>
        </div>
        <TopicsDirectory />
      </section>

      <section className="manifesto">
        <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> OUR POINT OF VIEW</span>
        <blockquote>“The work behind a story<br />should be <em>as trustworthy</em><br />as the story itself.”</blockquote>
        <div className="manifesto-bottom">
          <span>RESEARCH PRIVATELY.<br />PUBLISH TRANSPARENTLY.</span>
          <span className="manifesto-mark">TH<span>/</span>TS</span>
          <span>BUILT FOR ORIGINAL<br />IDEAS, EVERYWHERE.</span>
        </div>
      </section>

      <section className="closing-cta">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT QUESTION STARTS HERE</span>
          <h2>Make room for<br /><em>the whole story.</em></h2>
        </div>
        <Link className="button button-dark" href="/signin?create=1">Start your THANATOS <span>↗</span></Link>
      </section>
    </>
  );
}
