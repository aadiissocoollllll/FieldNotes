"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [checkedToken, setCheckedToken] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const resetToken = new URLSearchParams(window.location.search).get("token") || "";
    setToken(resetToken);
    setCheckedToken(true);
    if (resetToken) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("Passwords do not match.");
      setBusy(false);
      return;
    }
    try {
      const result = await api<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password })
      });
      setDone(true);
      setMessage(result.message);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof ApiError ? error.message : "Could not reset your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <Link href="/" className="auth-wordmark">THANATOS<span> / ACCOUNT RECOVERY</span></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> CREDENTIAL UPDATE</span>
          <h1>Choose a strong <em>new password.</em></h1>
          <p>Use at least 12 characters. Reset links work once and expire after 30 minutes to protect account integrity.</p>
        </div>
        <span className="auth-aside-footer">RESEARCH THE QUESTION. PRESERVE THE RECORD. PUBLISH THE KNOWLEDGE.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="tn-eyebrow">Account Recovery</span>
          <h2>Choose a new<br /><em>password.</em></h2>
          <p className="auth-lede">Reset tokens are cleared from your browser address bar immediately upon loading this screen.</p>

          {checkedToken && !token && !done && (
            <div className="notice notice-error" role="alert">
              No reset token was found in this link. Request a fresh password reset link to continue.
            </div>
          )}

          {done ? (
            <div className="auth-signed-in-links">
              <div className="notice notice-success" role="status">{message}</div>
              <Link className="tn-btn tn-btn-primary auth-submit" href="/signin">Sign in with new password →</Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={submit}>
              <div className="auth-field">
                <label className="auth-field-label" htmlFor="reset-password">New password</label>
                <input id="reset-password" autoComplete="new-password" name="password" type="password" required minLength={12} maxLength={128} placeholder="At least 12 characters" />
              </div>
              <div className="auth-field">
                <label className="auth-field-label" htmlFor="reset-confirm">Confirm password</label>
                <input id="reset-confirm" autoComplete="new-password" type="password" required minLength={12} maxLength={128} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Repeat the new password" />
              </div>
              {message && (
                <div className={isError ? "notice notice-error" : "notice"} role={isError ? "alert" : "status"}>
                  {message}
                </div>
              )}
              <button className="tn-btn tn-btn-primary auth-submit" type="submit" disabled={busy || !token}>
                {busy ? "Updating…" : "Update password →"}
              </button>
            </form>
          )}
          <p className="auth-toggle">
            <Link href="/forgot-password">Request a new reset link</Link> · <Link href="/signin">Return to sign in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
