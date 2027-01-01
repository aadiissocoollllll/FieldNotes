"use client";

import { NotificationRow, type NotificationItem } from "./notification-row";

function groupDayLabel(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

export function NotificationList({
  notifications,
  onMarkRead
}: {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
}) {
  const groups = new Map<string, NotificationItem[]>();
  for (const item of notifications) {
    const key = groupDayLabel(item.createdAt);
    const list = groups.get(key) || [];
    list.push(item);
    groups.set(key, list);
  }

  return (
    <>
      {[...groups.entries()].map(([day, items]) => (
        <section key={day} className="notifications-day-group" aria-label={day}>
          <h2>{day}</h2>
          <div className="notifications-day-card">
            {items.map((item) => (
              <NotificationRow key={item.id} notification={item} onMarkRead={onMarkRead} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
