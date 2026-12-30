"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Ticket = {
  id: string;
  reference: string;
  category: string;
  subject: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  requester: { id: string; name: string; username: string; email?: string };
  messages: {
    id: string;
    authorId: string;
    authorRole: "REQUESTER" | "SUPPORT";
    authorName: string;
    body: string;
    createdAt: string;
  }[];
  emailNotifications: {
    id: string;
    kind: string;
    status: string;
    sentAt: string | null;
    lastError: string;
  }[];
};

const statuses = ["OPEN", "IN_PROGRESS", "WAITING_ON_USER", "RESOLVED", "CLOSED"];

export default function SupportTicketPage() {
  const params = useParams<{ ticketId: string }>();
  const ticketId = params.ticketId;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [supportAgent, setSupportAgent] = useState(false);
  const [supportAvailable, setSupportAvailable] = useState(true);
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTicket = useCallback(async () => {
    setError("");
    try {
      const result = await api<{ ticket: Ticket; supportAgent: boolean; supportAvailable: boolean }>(`/support/tickets/${ticketId}`);
      setTicket(result.ticket);
      setSupportAgent(result.supportAgent);
      setSupportAvailable(result.supportAvailable);
      setStatus(result.ticket.status);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "This support request could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/signin?next=${encodeURIComponent(`/support/tickets/${ticketId}`)}`);
      return;
    }
    void loadTicket();
  }, [authLoading, loadTicket, router, ticketId, user]);

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/support/tickets/${ticketId}/messages`, {
        method: "POST",
        body: JSON.stringify({ message: reply })
      });
      setReply("");
      setNotice("Your reply was added to this ticket.");
      await loadTicket();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Your reply could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function saveStatus() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/support/tickets/${ticketId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      setNotice("Ticket status updated.");
      await loadTicket();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Ticket status could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  if (loading || authLoading) return <main className="information-page support-page"><div className="page-loading" role="status">Loading support request…</div></main>;
  if (error && !ticket) return <main className="information-page support-page"><div className="notice notice-error" role="alert">{error}</div><Link className="button button-outline" href="/support">Back to support requests</Link></main>;
  if (!ticket) return null;

  return (
    <main className="information-page support-page">
      <nav className="information-breadcrumb" aria-label="Breadcrumb"><Link href="/help">Help Centre</Link><span>/</span><Link href="/support">Support requests</Link><span>/</span><span>{ticket.reference}</span></nav>
      <header className="information-header support-ticket-header">
        <span className="eyebrow"><span className="eyebrow-line" /> {ticket.reference} · {ticket.category.replaceAll("_", " ")}</span>
        <h1>{ticket.subject}</h1>
        <p>Opened {new Date(ticket.createdAt).toLocaleString()} · Updated {new Date(ticket.updatedAt).toLocaleString()}</p>
        <div className="support-actions">
          <span className={`status-pill status-${ticket.status.toLowerCase()}`}>{ticket.status.replaceAll("_", " ")}</span>
          {supportAgent && <span className="support-requester">{ticket.requester.name}{ticket.requester.email ? ` · ${ticket.requester.email}` : ""}</span>}
          {!supportAgent && <Link className="button button-outline button-small" href="/support">All requests</Link>}
        </div>
      </header>
      {!supportAvailable && <div className="notice notice-error" role="status">Support staff access is not configured for this deployment. This ticket may not reach an operator.</div>}
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {notice && <div className="notice notice-success" role="status">{notice}</div>}
      <section className="support-conversation" aria-label="Ticket conversation">
        {ticket.messages.map((message) => <article className={`support-message support-message-${message.authorRole.toLowerCase()}`} key={message.id}>
          <header><b>{message.authorRole === "SUPPORT" ? "THANATOS Support" : supportAgent ? message.authorName : "You"}</b><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time></header>
          <p>{message.body}</p>
        </article>)}
      </section>
      <section className="support-notifications" aria-label="Email notification delivery">
        <h2>Email updates</h2>
        {ticket.emailNotifications.length === 0
          ? <p>No email updates have been queued.</p>
          : <ul>{ticket.emailNotifications.map((notification) => <li key={notification.id}><span>{notification.kind.replaceAll("_", " ").toLowerCase()}</span><b>{notification.status.toLowerCase()}</b>{notification.status === "SENT" && notification.sentAt && <time dateTime={notification.sentAt}>{new Date(notification.sentAt).toLocaleString()}</time>}{notification.lastError && <small>{notification.lastError}</small>}</li>)}</ul>}
        <p>Email status reflects the last recorded delivery attempt; pending, blocked or failed messages are not presented as delivered.</p>
      </section>
      {supportAgent && <section className="support-status-control">
        <label>Ticket status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {statuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
          </select>
        </label>
        <button className="button button-outline button-small" type="button" disabled={busy || status === ticket.status} onClick={() => void saveStatus()}>Update status</button>
      </section>}
      {ticket.status === "CLOSED"
        ? <div className="workspace-empty"><div><b>This ticket is closed.</b><p>Open a new request if you need more help.</p><Link className="button button-dark button-small" href="/support/new">Open a new request</Link></div></div>
        : <form className="support-form support-reply-form" onSubmit={submitReply}>
          <label>{supportAgent ? "Reply to the requester" : "Add a reply"}
            <textarea value={reply} onChange={(event) => setReply(event.target.value)} maxLength={5_000} minLength={1} rows={6} required placeholder="Write a clear, relevant reply." />
            <small>Replies are stored in this ticket thread. Email updates are queued separately and show their delivery status above.</small>
          </label>
          <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Saving reply…" : "Send reply"} <span aria-hidden="true">↗</span></button>
        </form>}
    </main>
  );
}
