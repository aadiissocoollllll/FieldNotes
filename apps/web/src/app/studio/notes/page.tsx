"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import { decryptPrivateText } from "@/lib/e2e";

type Note = { id: string; title: string; content: string; e2eCiphertext?: string; e2eNonce?: string; e2eAlgorithm?: string; updatedAt: string; author: { id: string; name: string }; investigation: { id: string; title: string } };

export default function NotesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ notes: Note[] }>("/investigations/notes")
      .then(async ({ notes: items }) => setNotes(await Promise.all(items.map(async (note) => {
        if (!note.e2eCiphertext || !note.e2eNonce) return note;
        try {
          return { ...note, content: await decryptPrivateText(note.e2eCiphertext, note.e2eNonce) };
        } catch {
          return { ...note, content: "This encrypted note could not be opened on this device." };
        }
      }))))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Notes could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const visible = notes.filter((note) => `${note.title} ${note.content} ${note.investigation.title}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="notes" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / NOTES</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE NOTES</span><h1>Questions.<br /><em>Leads. Observations.</em></h1><p>Search working notes across authorized investigations.</p></div></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="workspace-filter-bar"><label>Search notes<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, content, investigation" /></label></div>
        {loading ? <div className="page-loading">Loading notes…</div> : visible.length === 0 ? <div className="workspace-empty"><span>▧</span><div><b>No private notes match.</b><p>Create notes inside an investigation.</p></div></div> : <div className="notes-list">{visible.map((note) => <article className="note-card" key={note.id}><div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", justifyContent: "space-between" }}><span className="eyebrow">PRIVATE NOTE · {new Date(note.updatedAt).toLocaleDateString()}</span>{note.e2eCiphertext && <span className="tn-badge tn-badge-ok" title="Stored only as AES-256-GCM ciphertext; key resides on this device">🔒 Encrypted on this device</span>}</div><h3>{note.title}</h3><p>{note.content}</p>{note.content === "This encrypted note could not be opened on this device." && <p style={{ fontSize: "0.8rem", marginTop: "0.4rem" }}><Link href="/settings#linked-accounts" style={{ color: "var(--accent-signal)", textDecoration: "underline" }}>Import your private-key backup in Settings ↗</Link></p>}<Link className="text-button" href={`/studio/investigations/${note.investigation.id}`}>{note.investigation.title} ↗</Link></article>)}</div>}
      </main>
    </div>
  );
}
