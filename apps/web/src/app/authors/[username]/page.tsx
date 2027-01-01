"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { authorHref } from "@/lib/links";
import { publicMediaUrl } from "@/lib/media";
import { ArticleList } from "@/components/article-list";
import { ProfileHeader, ProfileTabs, type ProfileTabId, type PublicProfileData } from "@/components/profiles";

type AuthorUser = { name: string; username: string; avatarUrl: string | null };

export function AuthorPage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const [author, setAuthor] = useState<PublicProfileData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<ProfileTabId>("documents");
  const [followers, setFollowers] = useState<AuthorUser[]>([]);
  const [following, setFollowing] = useState<AuthorUser[]>([]);
  const [networkTab, setNetworkTab] = useState<"followers" | "following" | null>(null);

  useEffect(() => {
    let active = true;
    api<{ author: PublicProfileData }>(`/public/authors/${encodeURIComponent(username)}`)
      .then(({ author: result }) => { if (active) setAuthor(result); })
      .catch((problem: unknown) => {
        if (active) setError(problem instanceof ApiError ? problem.message : "Author profile is unavailable.");
      });
    api<{ users: AuthorUser[] }>(`/public/authors/${encodeURIComponent(username)}/followers`)
      .then(({ users }) => { if (active) setFollowers(users); })
      .catch(() => { if (active) setFollowers([]); });
    api<{ users: AuthorUser[] }>(`/public/authors/${encodeURIComponent(username)}/following`)
      .then(({ users }) => { if (active) setFollowing(users); })
      .catch(() => { if (active) setFollowing([]); });
    return () => { active = false; };
  }, [username]);

  if (error && !author) {
    return (
      <main className="tn-status-page">
        <span className="tn-eyebrow">Author Profile</span>
        <h1>Profile unavailable</h1>
        <p>{error}</p>
        <Link href="/authors" className="tn-btn tn-btn-primary">Browse authors</Link>
      </main>
    );
  }

  if (!author) {
    return (
      <main className="feed-shell">
        <div className="tn-skeleton" style={{ height: 210, marginBottom: "1.5rem" }} />
        <div className="tn-skeleton" style={{ height: 280 }} />
      </main>
    );
  }

  const visibleNetwork = networkTab === "followers" ? followers : following;

  return (
    <div className="public-page">
      <ProfileHeader
        author={author}
        isOwner={user?.username === author.username}
        canMessage={Boolean(user && user.username !== author.username)}
        onShowNetwork={(next) => setNetworkTab((curr) => curr === next ? null : next)}
      />

      <main className="feed-shell">
        {networkTab && (
          <section
            style={{ marginBottom: "2rem", padding: "1.25rem", border: "1px solid var(--border)", background: "var(--bg-subtle)" }}
            aria-label={networkTab}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontFamily: "var(--font-editorial-display)", fontSize: "1.5rem", fontWeight: 400 }}>
                {networkTab === "followers" ? `Followers (${followers.length})` : `Following (${following.length})`}
              </h2>
              <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={() => setNetworkTab(null)}>Close</button>
            </div>
            {visibleNetwork.length === 0 ? (
              <p style={{ fontSize: "0.875rem", color: "var(--fg-muted)", margin: 0 }}>No public accounts listed yet.</p>
            ) : (
              <div className="contributors-grid">
                {visibleNetwork.map((person) => (
                  <Link key={person.username} href={authorHref(person.username)} className="contributor-card">
                    <span className="avatar">
                      {person.avatarUrl ? <img className="avatar-image" src={publicMediaUrl(person.avatarUrl)} alt="" referrerPolicy="no-referrer" /> : person.name.slice(0, 1)}
                    </span>
                    <div>
                      <strong>{person.name}</strong>
                      <small>@{person.username}</small>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="feed-tabs-bar">
          <ProfileTabs active={tab} onChange={setTab} />
        </div>

        {tab === "documents" && (
          <section aria-label="Published documents">
            <ArticleList author={author.username} />
          </section>
        )}

        {tab === "research" && (
          <section aria-label="Research papers">
            <ArticleList author={author.username} contentType="RESEARCH_PAPER" />
          </section>
        )}

        {tab === "publications" && (
          <section className="empty-state">
            <h3>Publications directory</h3>
            <p>Explore publications where {author.name} publishes and contributes.</p>
            <Link href="/publications" className="tn-btn tn-btn-primary">Browse publications</Link>
          </section>
        )}

        {tab === "about" && (
          <section style={{ maxWidth: "var(--measure-reading)" }}>
            <span className="tn-eyebrow">About</span>
            <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "1.9rem", fontWeight: 400, margin: "0.5rem 0 0.9rem" }}>
              {author.name}
            </h2>
            <p style={{ lineHeight: 1.75, color: "var(--fg-soft)" }}>
              {author.bio || "This author has not added a biography yet."}
            </p>
            <dl className="legal-meta-grid" style={{ marginTop: "1.5rem" }}>
              <div><dt>Username</dt><dd>@{author.username}</dd></div>
              <div><dt>Published</dt><dd>{author.publishedArticleCount}</dd></div>
              <div><dt>Followers</dt><dd>{author.followerCount}</dd></div>
              <div><dt>Following</dt><dd>{author.followingCount}</dd></div>
            </dl>
          </section>
        )}
      </main>
    </div>
  );
}

export default AuthorPage;
