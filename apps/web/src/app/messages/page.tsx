"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { decryptPrivateText, encryptPrivateText } from "@/lib/e2e";
import { authorHref } from "@/lib/links";
import {
  ConversationList,
  MessageComposer,
  MessageList,
  type ConversationSummary,
  type MessageParticipant,
  type ThreadMessage
} from "@/components/messages";

type ConversationDetail = {
  id: string;
  participants: MessageParticipant[];
  messages: ThreadMessage[];
};

async function decryptThreadMessages(items: ThreadMessage[]): Promise<ThreadMessage[]> {
  return Promise.all(
    items.map(async (message) => {
      if (!message.e2eCiphertext || !message.e2eNonce) {
        return { ...message, decryptFailed: false, status: "sent" as const };
      }
      try {
        const plaintext = await decryptPrivateText(message.e2eCiphertext, message.e2eNonce);
        return { ...message, body: plaintext, decryptFailed: false, status: "sent" as const };
      } catch {
        return { ...message, body: "", decryptFailed: true, status: "sent" as const };
      }
    })
  );
}

function MessagesWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState("");
  const [activePeer, setActivePeer] = useState<MessageParticipant | null>(null);
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [encryptOnDevice, setEncryptOnDevice] = useState(false);
  const [listError, setListError] = useState("");
  const [sendError, setSendError] = useState("");
  const pollDelayRef = useRef(5000);

  const recipientParam = searchParams.get("recipient") || "";

  useEffect(() => {
    if (!activeId) return;
    try {
      setEncryptOnDevice(localStorage.getItem(`thanatos:msg-e2e:${activeId}`) === "1");
    } catch {
      setEncryptOnDevice(false);
    }
  }, [activeId]);

  function toggleEncryptOnDevice(next: boolean) {
    setEncryptOnDevice(next);
    if (!activeId) return;
    try {
      localStorage.setItem(`thanatos:msg-e2e:${activeId}`, next ? "1" : "0");
    } catch {
      // ignore storage failures
    }
  }

  const loadConversations = useCallback(async (silent = false) => {
    try {
      const result = await api<{ conversations: ConversationSummary[] }>("/conversations");
      setConversations(result.conversations);
      if (!silent) setListError("");
      pollDelayRef.current = 5000;
      return result.conversations;
    } catch (problem) {
      if (!silent) {
        setListError(problem instanceof ApiError ? problem.message : "Messages could not be loaded.");
      }
      pollDelayRef.current = Math.min(30000, pollDelayRef.current * 1.6);
      return null;
    }
  }, []);

  const openConversation = useCallback(async (id: string, silent = false) => {
    setActiveId(id);
    if (!silent) {
      setLoadingThread(true);
      setSendError("");
    }
    try {
      const result = await api<{ conversation: ConversationDetail }>(`/messages/conversations/${id}`);
      const peer = result.conversation.participants.find((p) => p.id !== user?.id) || result.conversation.participants[0] || null;
      setActivePeer(peer);
      setMessages(await decryptThreadMessages(result.conversation.messages));
      await api(`/conversations/${id}/read`, { method: "POST" }).catch(() => undefined);
      setConversations((current) => current.map((c) => c.id === id ? { ...c, unreadCount: 0 } : c));
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
      pollDelayRef.current = 5000;
    } catch (problem) {
      if (!silent) {
        setSendError(problem instanceof ApiError ? problem.message : "Conversation could not be loaded.");
      }
      pollDelayRef.current = Math.min(30000, pollDelayRef.current * 1.6);
    } finally {
      if (!silent) setLoadingThread(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin?next=/messages");
      return;
    }
    const conversationParam = searchParams.get("conversation");
    void loadConversations()
      .then((list) => {
        if (conversationParam) {
          void openConversation(conversationParam);
        } else if (list && list.length > 0 && !activeId) {
          // Leave unselected until the user picks a thread
        }
      })
      .finally(() => setLoadingList(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    let timer: number | undefined;

    const tick = async () => {
      if (cancelled) return;
      if (document.visibilityState === "visible") {
        await loadConversations(true);
        if (activeId) {
          const data = await api<{ messages: ThreadMessage[] }>(`/conversations/${activeId}/messages`).catch(() => null);
          if (data && !cancelled) {
            const decrypted = await decryptThreadMessages(data.messages);
            if (!cancelled) {
              setMessages((current) => {
                const pending = current.filter((m) => m.status === "sending" || m.status === "failed");
                return [...decrypted, ...pending];
              });
            }
          }
        }
      }
      if (!cancelled) {
        timer = window.setTimeout(() => { void tick(); }, pollDelayRef.current);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        pollDelayRef.current = 5000;
        void loadConversations(true);
      }
    };

    timer = window.setTimeout(() => { void tick(); }, pollDelayRef.current);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user, activeId, loadConversations]);

  async function handleCreateConversation(username: string) {
    setCreating(true);
    setListError("");
    try {
      const result = await api<{ conversation: { id: string } }>("/conversations", {
        method: "POST",
        body: JSON.stringify({ username })
      });
      await loadConversations();
      await openConversation(result.conversation.id);
    } catch (problem) {
      setListError(problem instanceof ApiError ? problem.message : "Could not start conversation.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSend(body: string, retryId?: string) {
    if (!activeId || !user) return;
    const tempId = retryId || `temp-${Date.now()}`;
    const optimistic: ThreadMessage = {
      id: tempId,
      body,
      e2eCiphertext: encryptOnDevice ? "pending" : "",
      createdAt: new Date().toISOString(),
      sender: { id: user.id, name: user.name, username: user.username, avatarUrl: user.avatarUrl },
      status: "sending"
    };

    setSendError("");
    setSending(true);
    setMessages((current) =>
      retryId
        ? current.map((m) => m.id === retryId ? { ...m, status: "sending" } : m)
        : [...current, optimistic]
    );

    try {
      let payload: Record<string, string>;
      if (encryptOnDevice) {
        const encrypted = await encryptPrivateText(body);
        payload = {
          e2eCiphertext: encrypted.ciphertext,
          e2eNonce: encrypted.nonce,
          e2eAlgorithm: "AES-GCM"
        };
      } else {
        payload = { body };
      }

      const result = await api<{ message: ThreadMessage }>(`/conversations/${activeId}/messages`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setMessages((current) => current.map((m) =>
        m.id === tempId
          ? {
              ...result.message,
              body,
              decryptFailed: false,
              status: "sent"
            }
          : m
      ));
      await loadConversations(true);
      window.dispatchEvent(new Event("thanatos:inbox-updated"));
    } catch (problem) {
      setMessages((current) => current.map((m) => m.id === tempId ? { ...m, status: "failed" } : m));
      setSendError(problem instanceof ApiError ? problem.message : "Message could not be sent. Retry or check your connection.");
    } finally {
      setSending(false);
    }
  }

  if (authLoading || loadingList) {
    return (
      <main className="messages-workspace" aria-label="Loading messages">
        <aside className="messages-pane-list" style={{ padding: "1rem", gap: "0.75rem" }}>
          <div className="tn-skeleton" style={{ height: 48 }} />
          <div className="tn-skeleton" style={{ height: 64 }} />
          <div className="tn-skeleton" style={{ height: 64 }} />
          <div className="tn-skeleton" style={{ height: 64 }} />
        </aside>
        <section className="messages-pane-thread" style={{ justifyContent: "center", alignItems: "center" }}>
          <p style={{ color: "var(--fg-muted)" }}>Loading your inbox…</p>
        </section>
      </main>
    );
  }

  return (
    <main className="messages-workspace">
      <ConversationList
        conversations={conversations}
        currentUserId={user?.id}
        activeId={activeId}
        onSelect={(id) => void openConversation(id)}
        onCreate={handleCreateConversation}
        creating={creating}
        initialRecipient={recipientParam}
      />

      <section className="messages-pane-thread" aria-label="Active conversation">
        {listError && (
          <div className="notice notice-error" role="alert" style={{ margin: "0.75rem 1.25rem 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{listError}</span>
            <button type="button" className="tn-btn tn-btn-sm" onClick={() => void loadConversations()}>Retry</button>
          </div>
        )}

        {!activeId ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "2rem", textAlign: "center" }}>
            <span className="tn-eyebrow">Direct Messaging</span>
            <h2 style={{ fontFamily: "var(--font-editorial-display)", fontSize: "2rem", fontWeight: 400, margin: "0.65rem 0 0.4rem" }}>
              Select a conversation
            </h2>
            <p style={{ maxWidth: "44ch", color: "var(--fg-soft)", fontSize: "0.9rem" }}>
              {conversations.length === 0
                ? "No conversations yet — message an author or publication contributor from their profile, or start one using @username."
                : "Choose a thread on the left to read and reply. Messages are encrypted at rest, and optional device-side AES-256-GCM mode stores only ciphertext."}
            </p>
          </div>
        ) : (
          <>
            <header className="messages-thread-header">
              <div>
                <h2>{activePeer?.name || "Conversation"}</h2>
                {activePeer?.username && <small>@{activePeer.username}</small>}
              </div>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {encryptOnDevice && (
                  <span className="tn-badge tn-badge-ok" title="Messages sent now are encrypted client-side with AES-256-GCM before upload">
                    🔒 Device E2E
                  </span>
                )}
                {activePeer?.username && (
                  <Link href={authorHref(activePeer.username)} className="tn-btn tn-btn-sm">
                    View profile ↗
                  </Link>
                )}
              </div>
            </header>

            {encryptOnDevice && (
              <div style={{ padding: "0.55rem 1.25rem", background: "var(--status-warn-bg)", color: "var(--status-warn)", fontSize: "0.75rem", borderBottom: "1px solid var(--border)" }} role="note">
                Device-encrypted mode is active: the server stores only ciphertext, nonce, and algorithm. Because automatic peer key exchange is not deployed, recipients need the same recovery key backup from{" "}
                <Link href="/settings#linked-accounts" style={{ textDecoration: "underline" }}>Settings</Link> to read these messages.
              </div>
            )}

            {loadingThread ? (
              <div className="messages-thread-scroll" style={{ justifyContent: "center", alignItems: "center" }}>
                <p style={{ color: "var(--fg-muted)" }}>Loading conversation…</p>
              </div>
            ) : (
              <MessageList
                messages={messages}
                currentUserId={user?.id}
                onRetry={(msg) => void handleSend(msg.body, msg.id)}
              />
            )}

            <MessageComposer
              disabled={!activeId || loadingThread}
              sending={sending}
              error={sendError}
              encryptOnDevice={encryptOnDevice}
              onToggleEncrypt={toggleEncryptOnDevice}
              onSend={(text) => handleSend(text)}
            />
          </>
        )}
      </section>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="page-loading">Loading messages…</div>}>
      <MessagesWorkspace />
    </Suspense>
  );
}
