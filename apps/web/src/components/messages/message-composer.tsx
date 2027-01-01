"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";

export function MessageComposer({
  disabled,
  sending,
  error,
  encryptOnDevice,
  onToggleEncrypt,
  onSend
}: {
  disabled: boolean;
  sending: boolean;
  error: string;
  encryptOnDevice: boolean;
  onToggleEncrypt: (next: boolean) => void;
  onSend: (body: string) => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function resize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  async function submit() {
    const trimmed = body.trim();
    if (!trimmed || disabled || sending) return;
    setBody("");
    if (textareaRef.current) textareaRef.current.style.height = "44px";
    await onSend(trimmed);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submit();
  }

  return (
    <form className="messages-composer" onSubmit={handleFormSubmit}>
      {error && (
        <div className="notice notice-error" role="alert" style={{ margin: 0 }}>
          {error}
        </div>
      )}
      <div className="messages-composer-row">
        <label className="sr-only" htmlFor="message-composer-input">Message text</label>
        <textarea
          ref={textareaRef}
          id="message-composer-input"
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            resize();
          }}
          onKeyDown={handleKeyDown}
          maxLength={5000}
          rows={1}
          disabled={disabled}
          placeholder={
            encryptOnDevice
              ? "Write a device-encrypted message… (Enter to send, Shift+Enter for newline)"
              : "Write a message… (Enter to send, Shift+Enter for newline)"
          }
        />
        <button
          type="submit"
          className="tn-btn tn-btn-primary"
          disabled={disabled || sending || !body.trim()}
        >
          {sending ? "Sending…" : encryptOnDevice ? "Send 🔒" : "Send"}
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "space-between", alignItems: "center", fontSize: "0.68rem", color: "var(--fg-muted)", fontFamily: "var(--font-technical)" }}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer", color: encryptOnDevice ? "var(--fg)" : "var(--fg-muted)" }}>
          <input
            type="checkbox"
            checked={encryptOnDevice}
            onChange={(event) => onToggleEncrypt(event.target.checked)}
            disabled={disabled}
          />
          <span>
            {encryptOnDevice
              ? "Encrypted on this device (AES-256-GCM · ciphertext only stored)"
              : "Encrypt on this device (server stores encrypted at rest by default)"}
          </span>
        </label>
        <span>
          {encryptOnDevice && (
            <>
              <Link href="/settings#linked-accounts" style={{ textDecoration: "underline", marginRight: "0.65rem" }}>
                Key backup
              </Link>
            </>
          )}
          {body.length}/5000
        </span>
      </div>
    </form>
  );
}
