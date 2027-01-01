"use client";

import Link from "next/link";
import { safeRelativeHref } from "@/lib/links";

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
};

function typeLabel(type: string): string {
  switch (type) {
    case "NEW_FOLLOWER": return "Follow";
    case "PUBLICATION_FOLLOW": return "Publication";
    case "ARTICLE_LIKE": return "Like";
    case "ARTICLE_COMMENT": return "Comment";
    case "NEW_MESSAGE": return "Message";
    case "NEW_PUBLICATION": return "Published";
    case "SUBMISSION_UPDATED": return "Editorial";
    case "REVIEW_ASSIGNED": return "Review";
    default: return "Update";
  }
}

export function NotificationRow({
  notification,
  onMarkRead,
  onNavigate
}: {
  notification: NotificationItem;
  onMarkRead?: (id: string) => void;
  onNavigate?: () => void;
}) {
  const unread = !notification.readAt;
  const href = notification.href ? safeRelativeHref(notification.href, "/notifications") : "";

  const inner = (
    <>
      <span className="notif-dot" aria-hidden="true" />
      <div className="notif-row-copy">
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.15rem" }}>
          <span className="tn-badge">{typeLabel(notification.type)}</span>
          <time dateTime={notification.createdAt}>
            {new Date(notification.createdAt).toLocaleString(undefined, {
              month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
            })}
          </time>
        </div>
        <strong>{notification.title}</strong>
        {notification.body && <p>{notification.body}</p>}
      </div>
      {href && <span aria-hidden="true" style={{ color: "var(--fg-muted)", fontSize: "0.85rem" }}>↗</span>}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={unread ? "notif-row unread" : "notif-row"}
        onClick={() => {
          if (unread && onMarkRead) onMarkRead(notification.id);
          onNavigate?.();
        }}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={unread ? "notif-row unread" : "notif-row"}
      style={{ width: "100%", border: 0, borderBottom: "1px solid var(--border)", textAlign: "left", cursor: unread ? "pointer" : "default" }}
      onClick={() => {
        if (unread && onMarkRead) onMarkRead(notification.id);
      }}
    >
      {inner}
    </button>
  );
}
