"use client";

import Link from "next/link";
import { authorHref } from "@/lib/links";
import { publicMediaUrl } from "@/lib/media";

export type ContributorEntry = {
  role: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  bio?: string;
};

export function ContributorList({ contributors }: { contributors: ContributorEntry[] }) {
  if (contributors.length === 0) {
    return (
      <div className="empty-state">
        <h3>No public contributors listed</h3>
        <p>Contributors whose profiles are public will appear here with their editorial role.</p>
      </div>
    );
  }

  return (
    <div className="contributors-grid">
      {contributors.map((person) => (
        <Link key={person.username} href={authorHref(person.username)} className="contributor-card">
          <span className="avatar" aria-hidden="true">
            {person.avatarUrl ? (
              <img className="avatar-image" src={publicMediaUrl(person.avatarUrl)} alt="" referrerPolicy="no-referrer" />
            ) : (
              person.name.slice(0, 1).toUpperCase()
            )}
          </span>
          <div style={{ minWidth: 0 }}>
            <strong>{person.name}</strong>
            <small>@{person.username}</small>
            <div style={{ marginTop: "0.25rem" }}>
              <span className="tn-badge">{person.role.replaceAll("_", " ")}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
