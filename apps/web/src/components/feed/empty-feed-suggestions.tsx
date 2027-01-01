"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { authorHref, publicationHref, topicHref } from "@/lib/links";
import { FollowButton } from "@/components/reader-actions";

type Suggestions = {
  authors: { name: string; username: string; bio: string; _count: { articles: number; followedAuthors: number } }[];
  publications: { id: string; name: string; slug: string; description: string; _count: { articles: number; follows: number } }[];
  topics: { id: string; name: string; slug: string; _count: { articles: number; follows: number } }[];
};

export function EmptyFeedSuggestions({ onFollowed }: { onFollowed?: () => void }) {
  const [data, setData] = useState<Suggestions | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<Suggestions>("/users/suggestions")
      .then((result) => { if (active) setData(result); })
      .catch(() => { if (active) setError("Suggestions could not be loaded right now."); });
    return () => { active = false; };
  }, []);

  if (error) {
    return (
      <div className="empty-state">
        <h3>Build your feed</h3>
        <p>{error}</p>
        <Link href="/discover" className="tn-btn tn-btn-primary">Explore published work</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="suggestions-grid" aria-label="Loading suggestions">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="tn-skeleton" style={{ height: 210 }} />
        ))}
      </div>
    );
  }

  const hasAny = data.authors.length || data.publications.length || data.topics.length;
  if (!hasAny) {
    return (
      <div className="empty-state">
        <h3>Your feed is ready</h3>
        <p>As authors, publications, and topics publish work on THANATOS, you can follow them here to keep everything together.</p>
        <Link href="/discover" className="tn-btn tn-btn-primary">Browse Discover</Link>
      </div>
    );
  }

  return (
    <section aria-label="Suggested voices to follow">
      <div style={{ marginBottom: "0.75rem" }}>
        <span className="tn-eyebrow">Get started</span>
        <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.8rem", fontWeight: 400, margin: "0.35rem 0" }}>
          Follow authors, publications &amp; topics
        </h2>
        <p style={{ margin: 0, color: "var(--fg-soft)", fontSize: "0.9rem" }}>
          Counts reflect real published records on this instance.
        </p>
      </div>
      <div className="suggestions-grid">
        <div className="suggestions-column">
          <h3>Authors</h3>
          {data.authors.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--fg-muted)" }}>No public authors yet.</p>
          ) : data.authors.map((author) => (
            <div className="suggestion-row" key={author.username}>
              <div style={{ minWidth: 0 }}>
                <Link href={authorHref(author.username)}>{author.name}</Link>
                <small>@{author.username} · {author._count.articles} published</small>
              </div>
              <FollowButton kind="authors" value={author.username} label={author.name} onChange={onFollowed} />
            </div>
          ))}
        </div>

        <div className="suggestions-column">
          <h3>Publications</h3>
          {data.publications.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--fg-muted)" }}>No public publications yet.</p>
          ) : data.publications.map((pub) => (
            <div className="suggestion-row" key={pub.slug}>
              <div style={{ minWidth: 0 }}>
                <Link href={publicationHref(pub.slug)}>{pub.name}</Link>
                <small>{pub._count.articles} works · {pub._count.follows} followers</small>
              </div>
              <FollowButton kind="publications" value={pub.slug} label={pub.name} onChange={onFollowed} />
            </div>
          ))}
        </div>

        <div className="suggestions-column">
          <h3>Topics</h3>
          {data.topics.length === 0 ? (
            <p style={{ fontSize: "0.85rem", color: "var(--fg-muted)" }}>No active topics yet.</p>
          ) : data.topics.map((topic) => (
            <div className="suggestion-row" key={topic.slug}>
              <div style={{ minWidth: 0 }}>
                <Link href={topicHref(topic.slug)}>{topic.name}</Link>
                <small>{topic._count.articles} tagged works</small>
              </div>
              <FollowButton kind="topics" value={topic.slug} label={topic.name} onChange={onFollowed} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
