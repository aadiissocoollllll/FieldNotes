"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Participant = { id: string; name: string; username: string; avatarUrl: string | null };
type ConversationSummary = { id: string; updatedAt: string; unreadCount: number; participants: Participant[]; lastMessage: { id: string; senderId: string; body: string; createdAt: string } | null };
type ConversationDetail = { id: string; participants: Participant[]; messages: { id: string; sender: Participant; body: string; createdAt: string }[] };

export function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState("");
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadConversations() {
    const result = await api<{ conversations: ConversationSummary[] }>("/messages/conversations");
    setConversations(result.conversations);
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    const conversationId = searchParams.get("conversation");
    const recipient = searchParams.get("recipient");
    if (recipient) setRecipient(recipient);
    loadConversations()
      .then(() => { if (conversationId) void openConversation(conversationId); })
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Messages could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router, searchParams]);

  async function openConversation(id: string) {
    setActiveId(id);
    setError("");
    try {
      const result = await api<{ conversation: ConversationDetail }>(`/messages/conversations/${id}`);
      setConversation(result.conversation);
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Conversation could not be loaded.");
    }
  }

  async function createConversation(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const result = await api<{ conversation: { id: string } }>("/messages/conversations", {
        method: "POST",
        body: JSON.stringify({ username: recipient.trim().replace(/^@/, "") })
      });
      setRecipient("");
      await loadConversations();
      await openConversation(result.conversation.id);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Conversation could not be created.");
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!activeId || !body.trim()) return;
    setError("");
    try {
      await api(`/messages/conversations/${activeId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: body.trim() })
      });
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
      setBody("");
      await openConversation(activeId);
      await loadConversations();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Message could not be sent.");
    }
  }

  if (authLoading || loading) return <div className="page-loading">Loading messages…</div>;
  return (
    <main className="messages-page">
      <aside className="conversation-list">
        <header><span className="eyebrow">PRIVATE MESSAGES</span><h1>Conversations</h1></header>
        <form onSubmit={createConversation} className="conversation-create">
          <label htmlFor="message-recipient">Start a private conversation</label>
          <div><input id="message-recipient" value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="@username" required /><button type="submit" aria-label="Start conversation">Start</button></div>
        </form>
        {conversations.length === 0 ? <div className="empty-state"><h2>No conversations</h2><p>Start with a THANATOS username.</p></div> : conversations.map((item) => {
          const participant = item.participants.find((value) => value.id !== user?.id) || item.participants[0];
          return (
            <button type="button" className={item.id === activeId ? "conversation-row active" : "conversation-row"} key={item.id} onClick={() => void openConversation(item.id)}>
              <span className="avatar">{participant?.name.slice(0, 1).toUpperCase()}</span>
              <span><b>{participant?.name || "Conversation"}{item.unreadCount > 0 && <em className="conversation-unread">{item.unreadCount}</em>}</b><small>{item.lastMessage?.body || "No messages yet"}</small></span>
            </button>
          );
        })}
      </aside>
      <section className="conversation-thread" aria-live="polite">
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {!conversation ? <div className="empty-state"><span className="empty-icon">▱</span><h2>Select a conversation</h2><p>Choose a conversation or start one by username.</p></div> : <>
          <header><h2>{conversation.participants.find((participant) => participant.id !== user?.id)?.name || "Conversation"}</h2></header>
          <div className="message-history">{conversation.messages.length === 0 ? <p className="empty-state">No messages yet.</p> : conversation.messages.map((message) => <article className={message.sender.id === user?.id ? "message message-own" : "message"} key={message.id}><b>{message.sender.name}</b><p>{message.body}</p><time>{new Date(message.createdAt).toLocaleString()}</time></article>)}</div>
          <form className="message-compose" onSubmit={sendMessage}><label htmlFor="message-body" className="sr-only">Message</label><textarea id="message-body" value={body} onChange={(event) => setBody(event.target.value)} maxLength={5000} rows={3} placeholder="Write a message" /><button type="submit" className="button button-dark" disabled={!body.trim()}>Send</button></form>
        </>}
      </section>
    </main>
  );
}

function MessagesPageWithSearch() {
  return (
    <Suspense fallback={<div className="page-loading">Loading messages…</div>}>
      <MessagesPage />
    </Suspense>
  );
}

export default MessagesPageWithSearch;
