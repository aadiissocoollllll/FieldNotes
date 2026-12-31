"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArticleList } from "@/components/article-list";
import { ApiError, api } from "@/lib/api";
import { publicMediaUrl } from "@/lib/media";
import { FollowButton } from "@/components/reader-actions";
import { useAuth } from "@/lib/auth";

type Author = {
  name: string;
  username: string;
  avatarUrl: string | null;
  bio: string;
  accountDeleted: boolean;
  publishedArticleCount: number;
  followerCount: number;
  followingCount: number;
};
type AuthorUser = { name: string; username: string; avatarUrl: string | null };

export function AuthorPage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const [author, setAuthor] = useState<Author | null>(null);
  const [error, setError] = useState("");
  const [followers, setFollowers] = useState<AuthorUser[]>([]);
  const [following, setFollowing] = useState<AuthorUser[]>([]);
  const [listTab, setListTab] = useState<"followers" | "following" | null>(null);
  useEffect(() => {
    api<{ author: Author }>(`/public/authors/${username}`)
      .then(({ author: result }) => setAuthor(result))
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : "Reporter is unavailable."));
    api<{ users: AuthorUser[] }>(`/public/authors/${username}/followers`).then(({ users }) => setFollowers(users)).catch(() => setFollowers([]));
    api<{ users: AuthorUser[] }>(`/public/authors/${username}/following`).then(({ users }) => setFollowing(users)).catch(() => setFollowing([]));
  }, [username]);
  if (!author) return <div className="page-loading">{error || "Finding this reporter…"}</div>;
  const visibleUsers = listTab === "followers" ? followers : following;
  return (
    <div className="public-page">
      <section className="publication-masthead author-masthead">
        {author.avatarUrl ? <img className="avatar author-avatar" src={publicMediaUrl(author.avatarUrl)} alt={`${author.name} profile`} referrerPolicy="no-referrer" /> : <span className="avatar author-avatar">{author.name.slice(0, 1)}</span>}
        <span className="eyebrow"><span className="eyebrow-line" /> {author.accountDeleted ? "FORMER CONTRIBUTOR" : "INDEPENDENT REPORTER"}</span>
        <h1>{author.name}</h1>
        <p>@{author.username}</p>
        {author.bio && <p className="author-bio">{author.bio}</p>}
        <div className="author-profile-stats" aria-label="Author statistics">
          <button type="button" onClick={() => setListTab("followers")}><b>{author.followerCount}</b><span>Followers</span></button>
          <button type="button" onClick={() => setListTab("following")}><b>{author.followingCount}</b><span>Following</span></button>
          <span><b>{author.publishedArticleCount}</b><span>Published works</span></span>
        </div>
        {!author.accountDeleted && user?.username !== author.username && <div className="author-profile-actions">
          {user && <Link className="button button-dark" href={`/messages?recipient=${encodeURIComponent(author.username)}`}>Message {author.name} <span aria-hidden="true">↗</span></Link>}
          <FollowButton kind="authors" value={author.username} label={author.name} />
        </div>}
      </section>
      {listTab && (
        <section className="author-network-list" aria-label={listTab}>
          <div className="feed-heading"><div><span className="eyebrow">AUTHOR NETWORK</span><h2>{listTab === "followers" ? "Followers" : "Following"}</h2></div><button className="text-button" type="button" onClick={() => setListTab(null)}>Close</button></div>
          {visibleUsers.length === 0 ? <div className="empty-state"><h3>No public accounts yet</h3></div> : <div className="author-network-grid">{visibleUsers.map((person) => <Link className="author-network-card" href={`/authors/${person.username}`} key={person.username}>{person.avatarUrl ? <img src={publicMediaUrl(person.avatarUrl)} alt="" /> : <span className="avatar">{person.name.slice(0, 1)}</span>}<span><b>{person.name}</b><small>@{person.username}</small></span></Link>)}</div>}
        </section>
      )}
      <section className="public-feed"><div className="feed-heading"><div><span className="eyebrow">THE PUBLIC RECORD</span><h2>Published reporting</h2></div></div><ArticleList author={author.username} /></section>
    </div>
  );
}

export default AuthorPage;
