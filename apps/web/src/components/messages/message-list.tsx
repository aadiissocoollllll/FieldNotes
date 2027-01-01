"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { MessageParticipant } from "./conversation-row";

export type ThreadMessage = {
  id: string;
  sender: MessageParticipant;
  body: string;
  e2eCiphertext?: string;
  e2eNonce?: string;
  e2eAlgorithm?: string;
  decryptFailed?: boolean;
  createdAt: string;
  status?: "sending" | "sent" | "failed";
};

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric", year: "numeric" });
}

export function MessageList({
  messages,
  currentUserId,
  onRetry
}: {
  messages: ThreadMessage[];
  currentUserId?: string;
  onRetry?: (message: ThreadMessage) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="messages-thread-scroll" style={{ justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "var(--fg-muted)", fontSize: "0.9rem" }}>
          No messages in this thread yet. Write below to start the conversation.
        </p>
      </div>
    );
  }

  let previousDay = "";

  return (
    <div className="messages-thread-scroll" role="log" aria-live="polite">
      {messages.map((message) => {
        const day = dayLabel(message.createdAt);
        const showDivider = day !== previousDay;
        previousDay = day;
        const own = message.sender.id === currentUserId;
        const isE2e = Boolean(message.e2eCiphertext);
        const bubbleClass = [
          "message-bubble",
          own ? "own" : "",
          message.status === "failed" ? "failed" : ""
        ].filter(Boolean).join(" ");

        return (
          <div key={message.id} style={{ display: "flex", flexDirection: "column" }}>
            {showDivider && <div className="message-day-divider">{day}</div>}
            <article className={bubbleClass}>
              {!own && (
                <strong style={{ fontSize: "0.75rem", fontFamily: "var(--font-technical)" }}>
                  {message.sender.name}
                </strong>
              )}
              {isE2e && (
                <span className="tn-badge" style={{ alignSelf: "flex-start", fontSize: "0.6rem" }} title="Encrypted with AES-256-GCM using a device-held key in lib/e2e.ts">
                  {message.decryptFailed ? "🔒 Key required" : "🔒 Encrypted on this device"}
                </span>
              )}
              {message.decryptFailed ? (
                <p style={{ fontStyle: "italic", opacity: 0.85 }}>
                  This message is encrypted with a key not present on this device.{" "}
                  <Link href="/settings#linked-accounts" style={{ textDecoration: "underline" }}>
                    Import key backup in Settings
                  </Link>
                  .
                </p>
              ) : (
                <p>{message.body}</p>
              )}
              <footer>
                <time dateTime={message.createdAt}>
                  {new Date(message.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                </time>
                {own && message.status === "sending" && <span>Sending…</span>}
                {own && message.status === "failed" && (
                  <span>
                    Failed{" "}
                    {onRetry && (
                      <button
                        type="button"
                        onClick={() => onRetry(message)}
                        style={{ background: "none", border: 0, color: "inherit", textDecoration: "underline", cursor: "pointer" }}
                      >
                        Retry
                      </button>
                    )}
                  </span>
                )}
              </footer>
            </article>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
