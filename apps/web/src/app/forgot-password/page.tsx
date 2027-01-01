"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { api, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const result = await api<{ message: string }>("/auth/request-password-reset", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() })
      });
      setMessage(result.message);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof ApiError ? error.message : "Could not submit the request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (!email.trim()) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const result = await api<{ message: string }>("/auth/resend-password-reset", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() })
      });
      setMessage(result.message);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof ApiError ? error.message : "Could not resend the reset link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <Link href="/" className="auth-wordmark">THANATOS<span> / ACCOUNT RECOVERY</span></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> SECURITY &amp; ACCESS</span>
          <h1>Recover your <em>account</em> safely.</h1>
          <p>Password reset links are single-use and expire after 30 minutes. Existing private investigations remain protected during recovery.</p>
        </div>
        <span className="auth-aside-footer">RESEARCH THE QUESTION. PRESERVE THE RECORD. PUBLISH THE KNOWLEDGE.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="tn-eyebrow">Account Recovery</span>
          <h2>Reset your<br /><em>password.</em></h2>
          <p className="auth-lede">Enter your account email. If it is eligible and email delivery succeeds, follow the single-use reset link sent to it.</p>
          <form className="auth-form" onSubmit={submit}>
            <div className="auth-field">
              <label className="auth-field-label" htmlFor="forgot-email">Email address</label>
              <input
                id="forgot-email"
                autoComplete="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>
            {message && (
              <div className={isError ? "notice notice-error" : "notice"} role={isError ? "alert" : "status"}>
                {message}
              </div>
            )}
            <button className="tn-btn tn-btn-primary auth-submit" type="submit" disabled={busy || !email.trim()}>
              {busy ? "Sending…" : "Send reset link →"}
            </button>
          </form>
          {message && !isError && (
            <button className="text-button" type="button" onClick={() => void resend()} disabled={busy || !email.trim()} style={{ alignSelf: "flex-start" }}>
              Resend reset link
            </button>
          )}
          <p className="auth-toggle"><Link href="/signin">← Return to sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
