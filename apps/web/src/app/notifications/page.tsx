"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Notification = { id: string; type: string; title: string; body: string; href: string; readAt: string | null; createdAt: string };

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ notifications: Notification[]; unreadCount: number }>("/notifications")
      .then(({ notifications: items, unreadCount: count }) => {
        setNotifications(items);
        setUnreadCount(count);
      })
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Notifications could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  async function markRead() {
    await api("/notifications/read", { method: "POST", body: JSON.stringify({}) });
    setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    setUnreadCount(0);
    window.dispatchEvent(new Event("thanatos:inbox-updated"));
  }

  return (
    <div className="notifications-page">
      <header className="notifications-header"><div><span className="eyebrow"><span className="eyebrow-line" /> THANATOS / ACCOUNT</span><h1>Updates.</h1></div><button type="button" className="button button-outline button-small" onClick={() => void markRead()} disabled={unreadCount === 0}>Mark all read</button></header>
      <main className="notifications-list">
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? <div className="page-loading">Loading updates…</div> : notifications.length === 0 ? <div className="empty-state"><span className="empty-icon">◇</span><h3>You are all caught up</h3><p>Submission and review updates will appear here.</p></div> : notifications.map((notification) => <article className={notification.readAt ? "notification-row" : "notification-row notification-unread"} key={notification.id}><span className="notification-mark" aria-hidden="true">{notification.readAt ? "◇" : "●"}</span><div><h2>{notification.title}</h2>{notification.body && <p>{notification.body}</p>}<time>{new Date(notification.createdAt).toLocaleString()}</time></div>{notification.href ? <Link href={notification.href}>Open ↗</Link> : null}</article>)}
      </main>
    </div>
  );
}
