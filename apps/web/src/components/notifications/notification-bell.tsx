"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { NotificationRow, type NotificationItem } from "./notification-row";

export function NotificationBell({ unreadCount }: { unreadCount: number | null }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError("");
    api<{ notifications: NotificationItem[] }>("/notifications")
      .then((result) => {
        if (active) setItems(result.notifications.slice(0, 8));
      })
      .catch(() => {
        if (active) setError("Could not load recent notifications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function markOneRead(id: string) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item));
    try {
      await api(`/notifications/${id}/read`, { method: "POST" });
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch {
      // Non-fatal in preview dropdown
    }
  }

  async function markAllRead() {
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    try {
      await api("/notifications/read-all", { method: "POST" });
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch {
      setError("Could not mark all read.");
    }
  }

  const badge = unreadCount !== null && unreadCount > 0 ? (unreadCount > 99 ? "99+" : String(unreadCount)) : null;

  return (
    <div className="notif-bell-wrap" ref={wrapRef}>
      <button
        type="button"
        className="header-icon-link"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Notifications"
        onClick={() => setOpen((current) => !current)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
        {badge && <span className="header-unread-badge">{badge}</span>}
      </button>

      {open && (
        <div className="notif-dropdown" role="menu" aria-label="Recent notifications">
          <div className="notif-dropdown-head">
            <span>Notifications</span>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <button
                type="button"
                className="feed-why-btn"
                onClick={() => void markAllRead()}
                disabled={!items.some((item) => !item.readAt)}
              >
                Mark all read
              </button>
              <Link href="/notifications" onClick={() => setOpen(false)} style={{ fontSize: "0.75rem", color: "var(--accent-signal)" }}>
                View all
              </Link>
            </div>
          </div>
          <div className="notif-dropdown-list">
            {loading ? (
              <p style={{ padding: "1.25rem", margin: 0, fontSize: "0.85rem", color: "var(--fg-muted)" }}>Loading updates…</p>
            ) : error ? (
              <p style={{ padding: "1.25rem", margin: 0, fontSize: "0.85rem", color: "var(--status-err)" }}>{error}</p>
            ) : items.length === 0 ? (
              <p style={{ padding: "1.25rem", margin: 0, fontSize: "0.85rem", color: "var(--fg-muted)" }}>You are all caught up.</p>
            ) : (
              items.map((item) => (
                <NotificationRow
                  key={item.id}
                  notification={item}
                  onMarkRead={(id) => void markOneRead(id)}
                  onNavigate={() => setOpen(false)}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
