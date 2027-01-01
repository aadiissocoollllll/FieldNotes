"use client";

import { publicMediaUrl } from "@/lib/media";
import { UnreadBadge } from "./unread-badge";

export type MessageParticipant = {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
};

export type ConversationSummary = {
  id: string;
  updatedAt: string;
  unreadCount: number;
  participants: MessageParticipant[];
  lastMessage: {
    id: string;
    senderId: string;
    body: string;
    e2eCiphertext?: string;
    e2eNonce?: string;
    e2eAlgorithm?: string;
    createdAt: string;
  } | null;
};

function formatShortTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ConversationRow({
  conversation,
  currentUserId,
  active,
  onSelect
}: {
  conversation: ConversationSummary;
  currentUserId?: string;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const peer = conversation.participants.find((p) => p.id !== currentUserId) || conversation.participants[0];
  const label = peer?.name || "Conversation";
  const lastIsE2e = Boolean(conversation.lastMessage?.e2eCiphertext);
  const lastBody = conversation.lastMessage
    ? (lastIsE2e ? "Encrypted on this device" : conversation.lastMessage.body)
    : "No messages yet";
  const timestamp = conversation.lastMessage?.createdAt || conversation.updatedAt;

  return (
    <button
      type="button"
      className={active ? "conversation-item active" : "conversation-item"}
      onClick={() => onSelect(conversation.id)}
      aria-current={active ? "true" : undefined}
    >
      <span className="avatar" aria-hidden="true">
        {peer?.avatarUrl ? (
          <img className="avatar-image" src={publicMediaUrl(peer.avatarUrl)} alt="" referrerPolicy="no-referrer" />
        ) : (
          label.slice(0, 1).toUpperCase()
        )}
      </span>
      <span className="conversation-item-copy">
        <span className="conversation-item-top">
          <strong>{label}</strong>
          <time dateTime={timestamp}>{formatShortTime(timestamp)}</time>
        </span>
        <span className="conversation-item-preview">
          <span>{lastIsE2e ? "🔒 " : ""}{lastBody}</span>
          <UnreadBadge count={conversation.unreadCount} label={`${conversation.unreadCount} unread messages`} />
        </span>
      </span>
    </button>
  );
}
