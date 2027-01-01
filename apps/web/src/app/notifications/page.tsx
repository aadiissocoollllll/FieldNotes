"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { NotificationList, type NotificationItem } from "@/components/notifications";

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<{ notifications: NotificationItem[]; unreadCount: number }>("/notifications");
      setNotifications(result.notifications);
      setUnreadCount(result.unreadCount);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Notifications could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin?next=/notifications");
      return;
    }
    void load();
  }, [authLoading, user, router, load]);

  async function markOneRead(id: string) {
    const previous = notifications;
    setNotifications((items) => items.map((item) => item.id === id ? { ...item, readAt: item.readAt || new Date().toISOString() } : item));
    setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await api(`/notifications/${id}/read`, { method: "POST" });
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch {
      setNotifications(previous);
    }
  }

  async function markAllRead() {
    const previous = notifications;
    const prevCount = unreadCount;
    setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    setUnreadCount(0);
    try {
      await api("/notifications/read-all", { method: "POST" });
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch (problem) {
      setNotifications(previous);
      setUnreadCount(prevCount);
      setError(problem instanceof ApiError ? problem.message : "Could not mark all notifications as read.");
    }
  }

  const visible = filter === "unread" ? notifications.filter((n) => !n.readAt) : notifications;

  return (
    <main className="notifications-shell">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Notifications" }]} />
      <header className="feed-header">
        <div>
          <span className="tn-eyebrow">Alerts &amp; Activity</span>
          <h1>Notifications</h1>
          <p>Follows, likes, comments, messages, and editorial decisions.</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <div className="feed-view-toggle" role="group" aria-label="Filter notifications">
            <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
            <button type="button" className={filter === "unread" ? "active" : ""} onClick={() => setFilter("unread")}>
              Unread ({unreadCount})
            </button>
          </div>
          <button
            type="button"
            className="tn-btn tn-btn-sm"
            disabled={unreadCount === 0}
            onClick={() => void markAllRead()}
          >
            Mark all read
          </button>
        </div>
      </header>

      {error && (
        <div className="notice notice-error" role="alert" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{error}</span>
          <button type="button" className="tn-btn tn-btn-sm" onClick={() => void load()}>Retry</button>
        </div>
      )}

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "1.5rem" }}>
          <div className="tn-skeleton" style={{ height: 74 }} />
          <div className="tn-skeleton" style={{ height: 74 }} />
          <div className="tn-skeleton" style={{ height: 74 }} />
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state" style={{ marginTop: "2rem" }}>
          <h3>{filter === "unread" ? "No unread notifications" : "You are all caught up"}</h3>
          <p>New activity from your documents, follows, and editorial desks will appear here.</p>
        </div>
      ) : (
        <NotificationList notifications={visible} onMarkRead={(id) => void markOneRead(id)} />
      )}
    </main>
  );
}
