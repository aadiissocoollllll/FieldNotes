"use client";

import Link from "next/link";
import { useState } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FollowButton } from "@/components/reader-actions";
import { publicationRssHref } from "@/lib/links";
import { useAuth } from "@/lib/auth";
import { ContributorList, type ContributorEntry } from "./contributor-list";
import { ArticleList } from "@/components/article-list";

export type PublicationDetailData = {
  id: string;
  name: string;
  slug: string;
  description: string;
  editorialPolicy: string;
  kind: string;
  followerCount: number;
  articleCount: number;
  memberCount: number;
  contributors: ContributorEntry[];
};

export function PublicationMasthead({ publication }: { publication: PublicationDetailData }) {
  const { user } = useAuth();
  const [tab, setTab] = useState<"documents" | "about" | "contributors">("documents");
  const [followers, setFollowers] = useState(publication.followerCount);
  const canContribute = Boolean(user && publication.contributors.some((c) => c.username === user.username));

  return (
    <>
      <header className="masthead-shell publication-masthead">
        <div className="masthead-inner">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Publications", href: "/publications" }, { label: publication.name }]} />
          <div className="masthead-top">
            <div className="masthead-identity publication-masthead-identity">
              <span className="publication-monogram" style={{ width: 60, height: 60, fontSize: "2rem", flex: "0 0 auto" }} aria-hidden="true">
                {publication.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <span className="tn-eyebrow">Independent {publication.kind.replaceAll("_", " ").toLocaleLowerCase()}</span>
                <h1>{publication.name}</h1>
                <p>{publication.description || "Independent reporting and research published on THANATOS."}</p>
              </div>
            </div>

            <div className="masthead-actions">
              <FollowButton
                kind="publications"
                value={publication.slug}
                label={publication.name}
                onChange={(nowFollowing) => setFollowers((c) => Math.max(0, c + (nowFollowing ? 1 : -1)))}
              />
              {canContribute && (
                <Link href="/studio?create=article" className="tn-btn tn-btn-primary">
                  Write here
                </Link>
              )}
              <a href={publicationRssHref(publication.slug)} className="tn-btn tn-btn-ghost" target="_blank" rel="noreferrer">
                RSS ↗
              </a>
            </div>
          </div>

          <div className="masthead-stats">
            <span><strong>{publication.articleCount}</strong>Documents</span>
            <span><strong>{followers}</strong>Followers</span>
            <span><strong>{publication.contributors.length}</strong>Contributors</span>
          </div>

          <div className="masthead-tabs">
            <div className="feed-tabs" role="tablist" aria-label="Publication sections">
              {(["documents", "about", "contributors"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  className={tab === id ? "feed-tab active" : "feed-tab"}
                  onClick={() => setTab(id)}
                >
                  {id === "documents" ? "Documents" : id === "about" ? "About" : `Contributors (${publication.contributors.length})`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="feed-shell">
        {tab === "documents" && (
          <section aria-label="Published documents">
            <div className="publication-latest-heading">
              <span className="tn-eyebrow">The latest from {publication.name}</span>
              <h2>Recent work</h2>
            </div>
            <ArticleList publication={publication.slug} />
          </section>
        )}

        {tab === "about" && (
          <section style={{ maxWidth: "var(--measure-reading)" }} aria-label="About this publication">
            <span className="tn-eyebrow">Editorial Orientation</span>
            <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "2rem", fontWeight: 400, margin: "0.6rem 0 1rem" }}>
              About {publication.name}
            </h2>
            <p style={{ lineHeight: 1.75, color: "var(--fg-soft)" }}>
              {publication.description || "This publication has not yet added an extended description."}
            </p>
            <h3 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.45rem", fontWeight: 400, margin: "2rem 0 0.75rem" }}>
              Editorial Policy
            </h3>
            <p style={{ lineHeight: 1.75, color: "var(--fg-soft)", whiteSpace: "pre-wrap" }}>
              {publication.editorialPolicy || "Independent publication policy has not yet been posted by this publication's editors. Each publication remains responsible for its own verification and corrections."}
            </p>
            <div style={{ marginTop: "2rem", padding: "1rem", border: "1px solid var(--border)", background: "var(--bg-subtle)", fontSize: "0.85rem", color: "var(--fg-soft)" }}>
              <strong>Publication vs Document:</strong> A document retains its own authorship, content type, and citation record while belonging to at most one publication context.
            </div>
          </section>
        )}

        {tab === "contributors" && (
          <section aria-label="Publication contributors">
            <div style={{ marginBottom: "1.25rem" }}>
              <span className="tn-eyebrow">Editorial Team</span>
              <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "2rem", fontWeight: 400, margin: "0.5rem 0" }}>
                Contributors &amp; roles
              </h2>
            </div>
            <ContributorList contributors={publication.contributors} />
          </section>
        )}
      </main>
    </>
  );
}
