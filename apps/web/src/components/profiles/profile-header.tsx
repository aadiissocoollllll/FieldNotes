"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { publicMediaUrl } from "@/lib/media";
import { FollowButton } from "@/components/reader-actions";

export type PublicProfileData = {
  name: string;
  username: string;
  avatarUrl: string | null;
  bio: string;
  location?: string;
  website?: string;
  accountDeleted: boolean;
  publishedArticleCount: number;
  followerCount: number;
  followingCount: number;
};

export function ProfileHeader({
  author,
  isOwner,
  canMessage,
  onShowNetwork
}: {
  author: PublicProfileData;
  isOwner: boolean;
  canMessage: boolean;
  onShowNetwork: (tab: "followers" | "following") => void;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [messagingBusy, setMessagingBusy] = useState(false);
  const [messageError, setMessageError] = useState("");

  async function shareProfile() {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: author.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore cancelled share
    }
  }

  async function startConversation() {
    if (!user) {
      router.push(`/signin?next=${encodeURIComponent(`/authors/${author.username}`)}`);
      return;
    }
    setMessagingBusy(true);
    setMessageError("");
    try {
      const res = await api<{ conversation: { id: string } }>("/conversations", {
        method: "POST",
        body: JSON.stringify({ username: author.username })
      });
      router.push(`/messages?conversation=${encodeURIComponent(res.conversation.id)}`);
    } catch (problem) {
      setMessageError(problem instanceof ApiError ? problem.message : "Could not open conversation.");
    } finally {
      setMessagingBusy(false);
    }
  }

  return (
    <header className="masthead-shell">
      <div className="masthead-inner">
        <div className="masthead-top">
          <div className="masthead-identity">
            <span className="avatar" style={{ width: 64, height: 64, fontSize: "1.75rem" }} aria-hidden="true">
              {author.avatarUrl ? (
                <img className="avatar-image" src={publicMediaUrl(author.avatarUrl)} alt="" referrerPolicy="no-referrer" />
              ) : (
                author.name.slice(0, 1).toUpperCase()
              )}
            </span>
            <div>
              <span className="tn-eyebrow">{author.accountDeleted ? "Former Contributor" : "Author Profile"}</span>
              <h1>{author.name}</h1>
              <p style={{ fontFamily: "var(--font-technical)", fontSize: "0.8rem", color: "var(--fg-muted)" }}>
                @{author.username}
                {author.location ? ` · ${author.location}` : ""}
              </p>
              {author.bio && <p style={{ marginTop: "0.6rem" }}>{author.bio}</p>}
              {author.website && author.website.startsWith("https://") && (
                <p style={{ marginTop: "0.4rem", fontSize: "0.85rem" }}>
                  <a href={author.website} target="_blank" rel="noreferrer" style={{ color: "var(--accent-signal)", textDecoration: "underline" }}>
                    {author.website.replace(/^https:\/\//, "")} ↗
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="masthead-actions">
            {isOwner ? (
              <>
                <Link href="/settings" className="tn-btn tn-btn-primary tn-btn-sm">Edit profile</Link>
                <button
                  type="button"
                  className="tn-btn tn-btn-sm"
                  disabled
                  title="You cannot send a direct message to yourself"
                  aria-label="Message unavailable for your own profile"
                >
                  Message
                </button>
              </>
            ) : !author.accountDeleted ? (
              <>
                <FollowButton kind="authors" value={author.username} label={author.name} />
                {canMessage ? (
                  <button
                    type="button"
                    className="tn-btn tn-btn-sm"
                    disabled={messagingBusy}
                    onClick={() => void startConversation()}
                  >
                    {messagingBusy ? "Opening…" : "Message"}
                  </button>
                ) : (
                  <Link
                    href={`/signin?next=${encodeURIComponent(`/authors/${author.username}`)}`}
                    className="tn-btn tn-btn-sm"
                  >
                    Sign in to message
                  </Link>
                )}
              </>
            ) : null}
            <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={() => void shareProfile()}>
              {copied ? "Link copied" : "Share"}
            </button>
          </div>
        </div>

        {messageError && (
          <p role="alert" style={{ color: "var(--status-err)", fontSize: "0.8125rem", margin: 0 }}>{messageError}</p>
        )}

        <div className="masthead-stats" aria-label="Author statistics">
          <button type="button" onClick={() => onShowNetwork("followers")}>
            <strong>{author.followerCount}</strong>Followers
          </button>
          <button type="button" onClick={() => onShowNetwork("following")}>
            <strong>{author.followingCount}</strong>Following
          </button>
          <span><strong>{author.publishedArticleCount}</strong>Published works</span>
        </div>
      </div>
    </header>
  );
}
