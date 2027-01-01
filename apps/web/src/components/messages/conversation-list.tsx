"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ConversationRow, type ConversationSummary } from "./conversation-row";

export function ConversationList({
  conversations,
  currentUserId,
  activeId,
  onSelect,
  onCreate,
  creating,
  initialRecipient = ""
}: {
  conversations: ConversationSummary[];
  currentUserId?: string;
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: (username: string) => Promise<void>;
  creating: boolean;
  initialRecipient?: string;
}) {
  const [search, setSearch] = useState("");
  const [recipient, setRecipient] = useState(initialRecipient);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((item) => {
      const names = item.participants.map((p) => `${p.name} ${p.username}`).join(" ").toLowerCase();
      const preview = item.lastMessage?.body.toLowerCase() || "";
      return names.includes(q) || preview.includes(q);
    });
  }, [conversations, search]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    const cleaned = recipient.trim().replace(/^@/, "");
    if (!cleaned) return;
    await onCreate(cleaned);
    setRecipient("");
  }

  return (
    <aside className="messages-pane-list" aria-label="Conversations">
      <div className="messages-pane-head">
        <span className="tn-eyebrow">Private Messages</span>
        <h1>Inbox</h1>
        <label className="sr-only" htmlFor="conversation-search">Search conversations</label>
        <input
          id="conversation-search"
          type="search"
          className="messages-search-input"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Filter conversations…"
        />
        <form onSubmit={(event) => void handleCreate(event)} className="messages-new-form">
          <label className="sr-only" htmlFor="new-message-recipient">Recipient username</label>
          <input
            id="new-message-recipient"
            type="text"
            className="messages-new-input"
            value={recipient}
            onChange={(event) => setRecipient(event.target.value)}
            placeholder="New: @username"
          />
          <button type="submit" className="tn-btn tn-btn-primary tn-btn-sm" disabled={creating || !recipient.trim()}>
            {creating ? "…" : "Start"}
          </button>
        </form>
      </div>
      <div className="messages-conversations-scroll">
        {filtered.length === 0 ? (
          <div style={{ padding: "1.5rem 1rem", fontSize: "0.85rem", color: "var(--fg-muted)" }}>
            {search.trim()
              ? "No conversations match your filter."
              : "No conversations yet. Start one with a THANATOS @username or from an author profile."}
          </div>
        ) : (
          filtered.map((conversation) => (
            <ConversationRow
              key={conversation.id}
              conversation={conversation}
              currentUserId={currentUserId}
              active={conversation.id === activeId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </aside>
  );
}
