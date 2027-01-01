"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";

export default function VerifyEmailPage() {
  const [status, setStatus] = useState("Checking your verification link…");
  const [verified, setVerified] = useState(false);
  const [isError, setIsError] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setStatus("Enter your account email below to request a fresh single-use verification link.");
      return;
    }
    window.history.replaceState(null, "", window.location.pathname);
    void api<{ message: string }>(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((result) => {
        setVerified(true);
        setStatus(result.message);
      })
      .catch((error: unknown) => {
        setIsError(true);
        setStatus(error instanceof ApiError ? error.message : "Could not verify this link. Please request a fresh verification email.");
      });
  }, []);

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    setIsError(false);
    try {
      const result = await api<{ message: string }>("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() })
      });
      setStatus(result.message);
    } catch (error) {
      setIsError(true);
      setStatus(error instanceof ApiError ? error.message : "Could not send a verification email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <Link href="/" className="auth-wordmark">THANATOS<span> / VERIFICATION</span></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> EMAIL VERIFICATION</span>
          <h1>Confirm your <em>account email.</em></h1>
          <p>Verification links work once and expire after 30 minutes. Confirmed accounts can sign in and access private workspaces.</p>
        </div>
        <span className="auth-aside-footer">RESEARCH THE QUESTION. PRESERVE THE RECORD. PUBLISH THE KNOWLEDGE.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="tn-eyebrow">Email Verification</span>
          <h2>Confirm your<br /><em>address.</em></h2>
          {status && (
            <div className={verified ? "notice notice-success" : isError ? "notice notice-error" : "notice"} role={isError ? "alert" : "status"}>
              {status}
            </div>
          )}
          {verified ? (
            <div className="auth-signed-in-links">
              <Link className="tn-btn tn-btn-primary auth-submit" href="/signin">Continue to sign in →</Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={resend}>
              <div className="auth-field">
                <label className="auth-field-label" htmlFor="verify-email-input">Email address</label>
                <input
                  id="verify-email-input"
                  autoComplete="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <button className="tn-btn tn-btn-primary auth-submit" type="submit" disabled={busy || !email.trim()}>
                {busy ? "Sending…" : "Resend verification email →"}
              </button>
            </form>
          )}
          <p className="auth-toggle"><Link href="/signin">← Return to sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
