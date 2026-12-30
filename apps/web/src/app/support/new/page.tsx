"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const categories = [
  ["ACCOUNT", "Account"],
  ["LOGIN", "Login"],
  ["TECHNICAL_ISSUE", "Technical issue"],
  ["EDITOR", "Editor"],
  ["PUBLISHING", "Publishing"],
  ["RESEARCH", "Research"],
  ["PRIVACY", "Privacy"],
  ["SECURITY", "Security"],
  ["COPYRIGHT", "Copyright"],
  ["OTHER", "Other"]
];

export default function NewSupportTicketPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [category, setCategory] = useState("TECHNICAL_ISSUE");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin?next=%2Fsupport%2Fnew");
  }, [authLoading, router, user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<{ ticket: { id: string } }>("/support/tickets", {
        method: "POST",
        body: JSON.stringify({ category, subject, message })
      });
      router.push(`/support/tickets/${result.ticket.id}`);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Your request could not be submitted. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="information-page support-page">
      <nav className="information-breadcrumb" aria-label="Breadcrumb"><Link href="/help">Help Centre</Link><span>/</span><Link href="/support">Support requests</Link><span>/</span><span>New request</span></nav>
      <header className="information-header">
        <span className="eyebrow"><span className="eyebrow-line" /> CONTACT SUPPORT</span>
        <h1>Tell us what happened.</h1>
        <p>Describe the problem and the steps you tried. Your request is private to your account and designated support staff.</p>
      </header>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <form className="support-form" onSubmit={submit}>
        <label>Category
          <select value={category} onChange={(event) => setCategory(event.target.value)} required>
            {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Subject
          <input value={subject} onChange={(event) => setSubject(event.target.value)} minLength={5} maxLength={160} required placeholder="A short description of the issue" />
          <small>Use 5–160 characters. A ticket reference will be assigned after submission.</small>
        </label>
        <label>What can we help with?
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={5_000} required rows={9} placeholder="Include what you expected, what happened and the steps you took." />
          <small>10–5,000 characters. Plain text only; do not include passwords, recovery codes or confidential source identities.</small>
        </label>
        <div className="support-form-warning"><b>Privacy note</b><p>Support staff can read this message to respond. Do not include credentials, private investigation notes or source-identifying material unless you have assessed that sharing it is appropriate.</p></div>
        <div className="support-actions">
          <button className="button button-dark" type="submit" disabled={busy || authLoading}>{busy ? "Submitting…" : "Submit support request"} <span aria-hidden="true">↗</span></button>
          <Link className="button button-outline" href="/support">Cancel</Link>
        </div>
      </form>
    </main>
  );
}
