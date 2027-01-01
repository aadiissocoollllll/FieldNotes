"use client";

export function UnreadBadge({ count, label }: { count: number; label?: string }) {
  if (count <= 0) return null;
  const text = count > 99 ? "99+" : String(count);
  return (
    <span className="unread-pill" aria-label={label || `${count} unread`}>
      {text}
    </span>
  );
}
