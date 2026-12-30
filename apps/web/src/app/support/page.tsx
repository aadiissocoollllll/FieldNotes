"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type SupportTicket = {
  id: string;
  reference: string;
  category: string;
  subject: string;
  status: string;
  updatedAt: string;
  messageCount: number;
  emailNotifications: { id: string; status: string; lastError: string }[];
};

const statuses = ["OPEN", "IN_PROGRESS", "WAITING_ON_USER", "RESOLVED", "CLOSED"];

export default function SupportPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [supportAgent, setSupportAgent] = useState(false);
  const [supportAvailable, setSupportAvailable] = useState(true);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = status ? `?status=${encodeURIComponent(status)}` : "";
      const result = await api<{
        tickets: SupportTicket[];
        supportAgent: boolean;
        supportAvailable: boolean;
      }>(`/support/tickets${query}`);
      setTickets(result.tickets);
      setSupportAgent(result.supportAgent);
      setSupportAvailable(result.supportAvailable);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Support requests could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/signin?next=%2Fsupport");
      return;
    }
    void loadTickets();
  }, [authLoading, loadTickets, router, user]);

  return (
    <main className="information-page support-page">
      <nav className="information-breadcrumb" aria-label="Breadcrumb"><Link href="/help">Help Centre</Link><span>/</span><span>Support requests</span></nav>
      <header className="information-header">
        <span className="eyebrow"><span className="eyebrow-line" /> {supportAgent ? "SUPPORT DESK" : "YOUR ACCOUNT"}</span>
        <h1>{supportAgent ? "Support inbox." : "Your support requests."}</h1>
        <p>{supportAgent ? "Review incoming requests, reply with context and record each ticket's current state." : "Keep questions and replies in one private thread. A reference number is assigned when you open a request."}</p>
        <div className="support-actions">
          {!supportAgent && <Link className="button button-dark" href="/support/new">Open a support request <span aria-hidden="true">＋</span></Link>}
          <label className="support-filter">Filter by status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
            </select>
          </label>
        </div>
      </header>
      {!supportAvailable && <div className="notice notice-error" role="status">Support staff access is not configured for this deployment. Your ticket data can be saved, but it may not reach a support operator.</div>}
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {loading ? <div className="page-loading" role="status">Loading support requests…</div>
        : tickets.length === 0
          ? <section className="workspace-empty"><span aria-hidden="true">◎</span><div><b>{status ? "No requests in this status." : "No support requests yet."}</b><p>{supportAgent ? "New requests will appear here when they are submitted." : "Open a request when you need help with your account, writing, research or a technical issue."}</p>{!supportAgent && <Link className="button button-outline button-small" href="/support/new">Start a support request <span aria-hidden="true">↗</span></Link>}</div></section>
          : <section className="support-ticket-list" aria-label={supportAgent ? "All support tickets" : "Your support tickets"}>
            {tickets.map((ticket) => {
              const blockedEmail = ticket.emailNotifications.find((notification) => notification.status === "BLOCKED" || notification.status === "FAILED");
              return <article className="support-ticket-row" key={ticket.id}>
                <div className="support-ticket-main">
                  <div className="support-ticket-meta"><span className={`status-pill status-${ticket.status.toLowerCase()}`}>{ticket.status.replaceAll("_", " ")}</span><code>{ticket.reference}</code><span>{ticket.category.replaceAll("_", " ").toLowerCase()}</span></div>
                  <h2><Link href={`/support/tickets/${ticket.id}`}>{ticket.subject}</Link></h2>
                  <p>{ticket.messageCount} {ticket.messageCount === 1 ? "message" : "messages"} · Updated {new Date(ticket.updatedAt).toLocaleString()}</p>
                  {blockedEmail && <small className="support-email-state" role="status">Email update: {blockedEmail.lastError || blockedEmail.status.toLowerCase()}</small>}
                </div>
                <Link className="row-arrow" href={`/support/tickets/${ticket.id}`} aria-label={`Open ${ticket.reference}`}>↗</Link>
              </article>;
            })}
          </section>}
      <aside className="support-privacy-note"><b>Protect your account and sources.</b><p>Support messages are stored with encryption at rest. Never include passwords, verification codes, recovery tokens or confidential source identities in a support request.</p><Link href="/documentation/contact-support">Read support guidance ↗</Link></aside>
    </main>
  );
}
