"use client";

import Link from "next/link";
import { ArticleList } from "@/components/article-list";
import { useAuth } from "@/lib/auth";

export function FollowingPage() {
  const { user, loading } = useAuth();
  return (
    <div className="public-page">
      <header className="public-page-hero">
        <div>
          <span className="eyebrow"><span className="eyebrow-line" /> YOUR READING FEED</span>
          <h1>From your <em>reading list.</em></h1>
          <p>Recent work from reporters, publications, and topics you follow.</p>
        </div>
      </header>
      <section className="public-feed">
        <div className="feed-heading"><div><span className="eyebrow">PERSONALIZED FOR YOU</span><h2>Following</h2></div><Link href="/discover">Discover more ↗</Link></div>
        {loading ? <p className="page-loading">Loading your feed…</p> : user
          ? <ArticleList following />
          : <div className="empty-state"><h3>Sign in for your personal feed</h3><p>Follow reporters, publications, and topics to keep their published work together.</p><Link className="button button-dark button-small" href="/signin">Sign in <span>↗</span></Link></div>}
      </section>
    </div>
  );
}

export default FollowingPage;
