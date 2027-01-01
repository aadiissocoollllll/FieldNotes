"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, api, apiUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import { decryptPrivateText, encryptPrivateText } from "@/lib/e2e";

type Source = { id: string; title: string; type: string; status: string; originalUrl: string | null; publisher: string | null; description: string; files: { id: string; originalName: string; mimeType: string; sizeBytes: number; scanState?: string; scanDetail?: string }[] };
type Note = { id: string; authorId: string; title: string; content: string; e2eCiphertext?: string; e2eNonce?: string; e2eAlgorithm?: string; updatedAt: string };
type TimelineEntry = { id: string; title: string; description: string; occurredAt: string; datePrecision: string };
type InvestigationMember = { id: string; name: string; username: string; email: string; role: string; createdAt: string };
type InvestigationActivity = { id: string; action: string; detail: string; createdAt: string; actor: { id: string; name: string; username: string } };
type Investigation = { id: string; ownerId: string; title: string; description: string; status: string; updatedAt: string; members?: InvestigationMember[]; activities?: InvestigationActivity[] };

export default function InvestigationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [investigation, setInvestigation] = useState<Investigation | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [tab, setTab] = useState<"sources" | "notes" | "timeline" | "collaboration">("sources");
  const [members, setMembers] = useState<InvestigationMember[]>([]);
  const [activities, setActivities] = useState<InvestigationActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editingDetails, setEditingDetails] = useState(false);
  const [details, setDetails] = useState({ title: "", description: "", status: "ACTIVE" });
  const [editingNote, setEditingNote] = useState("");
  const [noteDraft, setNoteDraft] = useState({ title: "", content: "" });
  const [newNoteEncrypted, setNewNoteEncrypted] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api<{ investigation: Investigation; sources: Source[]; notes: Note[] }>(`/investigations/${params.id}`);
      setInvestigation(result.investigation);
      setDetails({
        title: result.investigation.title,
        description: result.investigation.description,
        status: result.investigation.status
      });
      setSources(result.sources);
      setMembers(result.investigation.members || []);
      setActivities(result.investigation.activities || []);
      setNotes(await Promise.all(result.notes.map(async (note) => {
        if (!note.e2eCiphertext || !note.e2eNonce) return note;
        try {
          return { ...note, content: await decryptPrivateText(note.e2eCiphertext, note.e2eNonce) };
        } catch {
          return { ...note, content: "This encrypted note could not be opened on this device." };
        }
      })));
      setTimeline((result as typeof result & { investigation: { timeline?: TimelineEntry[] } }).investigation.timeline || []);
      setError("");
    } catch (problem) {
      if (problem instanceof ApiError && (problem.status === 401 || problem.status === 404)) router.replace(problem.status === 401 ? "/signin" : "/studio");
      else setError(problem instanceof ApiError ? problem.message : "Could not load this investigation.");
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  useEffect(() => { void load(); }, [load]);

  async function createSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await perform(async () => {
      await api(`/investigations/${params.id}/sources`, {
        method: "POST",
        body: JSON.stringify({
          title: form.get("title"), type: form.get("type"), originalUrl: form.get("originalUrl") || undefined,
          publisher: form.get("publisher") || undefined, description: form.get("description")
        })
      });
      formElement.reset();
      await load();
    });
  }

  async function createNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await perform(async () => {
      const title = String(form.get("title") || "");
      const content = String(form.get("content") || "");
      if (newNoteEncrypted) {
        const encrypted = await encryptPrivateText(content);
        await api(`/investigations/${params.id}/notes`, {
          method: "POST",
          body: JSON.stringify({
            title,
            e2eCiphertext: encrypted.ciphertext,
            e2eNonce: encrypted.nonce,
            e2eAlgorithm: "AES-GCM"
          })
        });
      } else {
        await api(`/investigations/${params.id}/notes`, { method: "POST", body: JSON.stringify({ title, content }) });
      }
      formElement.reset();
      setNewNoteEncrypted(false);
      await load();
    });
  }

  async function updateNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const noteId = editingNote;
    const existing = notes.find((note) => note.id === noteId);
    await perform(async () => {
      if (existing?.e2eCiphertext) {
        const encrypted = await encryptPrivateText(noteDraft.content);
        await api(`/investigations/${params.id}/notes/${noteId}`, {
          method: "PATCH",
          body: JSON.stringify({
            title: noteDraft.title,
            e2eCiphertext: encrypted.ciphertext,
            e2eNonce: encrypted.nonce,
            e2eAlgorithm: "AES-GCM"
          })
        });
        setEditingNote("");
        await load();
        return;
      }
      await api(`/investigations/${params.id}/notes/${noteId}`, {
        method: "PATCH",
        body: JSON.stringify(noteDraft)
      });
      setEditingNote("");
      await load();
    });
  }

  async function deleteNote(noteId: string) {
    if (!window.confirm("Delete this private research note? This cannot be undone.")) return;
    await perform(async () => {
      await api(`/investigations/${params.id}/notes/${noteId}`, { method: "DELETE" });
      await load();
    });
  }

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await perform(async () => {
      const result = await api<{ investigation: Investigation }>(`/investigations/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify(details)
      });
      setInvestigation(result.investigation);
      setEditingDetails(false);
    });
  }

  async function deleteInvestigation() {
    if (!window.confirm("Delete this investigation and its private notes, timeline, and unshared sources? This cannot be undone.")) return;
    await perform(async () => {
      await api(`/investigations/${params.id}`, { method: "DELETE" });
      router.replace("/studio");
    });
  }

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await perform(async () => {
      await api(`/investigations/${params.id}/members`, {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), role: form.get("role") })
      });
      formElement.reset();
      await load();
    });
  }

  async function removeMember(memberId: string, name: string) {
    if (!window.confirm(`Remove ${name} from this investigation?`)) return;
    await perform(async () => {
      await api(`/investigations/${params.id}/members/${memberId}`, { method: "DELETE" });
      await load();
    });
  }

  async function createTimeline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    await perform(async () => {
      await api(`/investigations/${params.id}/timeline`, {
        method: "POST",
        body: JSON.stringify({ title: form.get("title"), description: form.get("description"), occurredAt: form.get("occurredAt"), datePrecision: "DAY" })
      });
      formElement.reset();
      await load();
    });
  }

  async function uploadFile(sourceId: string, event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    await perform(async () => {
      await api(`/files/${sourceId}`, { method: "POST", body: form });
      await load();
    });
    input.value = "";
  }

  async function deleteFile(fileId: string, name: string) {
    if (!window.confirm(`Delete the uploaded file "${name}"? This cannot be undone.`)) return;
    await perform(async () => {
      await api(`/files/${fileId}`, { method: "DELETE" });
      await load();
    });
  }

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try { await action(); }
    catch (problem) { setError(problem instanceof ApiError ? problem.message : "That change could not be saved."); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="page-loading"><span className="loading-dot" /> Opening investigation…</div>;
  if (!investigation) return <div className="page-loading">This investigation isn’t available.</div>;

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="investigations" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> <b>/</b> INVESTIGATION</span><span>PRIVATE <i /></span></div>
        <section className="investigation-hero"><div><span className="eyebrow"><span className="eyebrow-line" /> PRIVATE INVESTIGATION / {investigation.status}</span><h1>{investigation.title}</h1><p>{investigation.description || "A private record for the questions still being followed."}</p></div><div className="investigation-hero-actions"><button className="button button-outline button-small" onClick={() => setEditingDetails((open) => !open)}>Edit details</button>{investigation.ownerId === user?.id && <button className="text-button" onClick={() => void deleteInvestigation()}>Delete investigation</button>}<span className="investigation-hero-icon">⌕</span></div></section>
        {editingDetails && <form className="inline-create-form" onSubmit={saveDetails}><label>Title<input value={details.title} required minLength={3} maxLength={180} onChange={(event) => setDetails({ ...details, title: event.target.value })} /></label><label>Description<textarea value={details.description} maxLength={5000} rows={3} onChange={(event) => setDetails({ ...details, description: event.target.value })} /></label><label>Status<select value={details.status} onChange={(event) => setDetails({ ...details, status: event.target.value })}><option value="ACTIVE">Active</option><option value="PAUSED">Paused</option><option value="COMPLETED">Completed</option><option value="ARCHIVED">Archived</option></select></label><button className="button button-dark button-small" disabled={busy}>Save investigation</button></form>}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="research-tabs" role="tablist">
          <button className={tab === "sources" ? "selected" : ""} onClick={() => setTab("sources")}>Sources <span>{sources.length}</span></button>
          <button className={tab === "notes" ? "selected" : ""} onClick={() => setTab("notes")}>Research notes <span>{notes.length}</span></button>
          <button className={tab === "timeline" ? "selected" : ""} onClick={() => setTab("timeline")}>Timeline <span>{timeline.length}</span></button>
          <button className={tab === "collaboration" ? "selected" : ""} onClick={() => setTab("collaboration")}>Collaborators <span>{members.length}</span></button>
        </div>
        {tab === "sources" && <section className="research-content">
          <div className="research-content-heading"><div><h2>Source library</h2><p>Save the record and preserve where it came from.</p></div></div>
          <form className="inline-create-form source-create-form" onSubmit={createSource}>
            <div className="form-row"><label>Source title<input name="title" required maxLength={240} placeholder="Name this source" /></label><label>Type<select name="type"><option value="DOCUMENT">Document</option><option value="ARTICLE">Article or report</option><option value="INTERVIEW">Interview</option><option value="DATASET">Dataset</option><option value="MEDIA">Photo, audio, or video</option><option value="OTHER">Other</option></select></label></div>
            <div className="form-row"><label>URL <span className="optional-label">OPTIONAL</span><input type="url" name="originalUrl" placeholder="https://" /></label><label>Publisher / author<input name="publisher" maxLength={200} placeholder="Organization or author" /></label></div>
            <label>Private context<textarea name="description" maxLength={20000} rows={2} placeholder="What should you remember about this source?" /></label>
            <button className="button button-dark button-small" disabled={busy}>{busy ? "Saving…" : "Add source"} <span>＋</span></button>
          </form>
          {sources.length === 0 ? <div className="workspace-empty"><span>⌕</span><div><b>The paper trail starts here.</b><p>Add an article, document, interview, or dataset to this private investigation.</p></div></div> :
            <div className="source-list">{sources.map((source) => <article className="source-card" key={source.id}>
              <div className="source-card-top"><span className="source-type">{source.type.replaceAll("_", " ")}</span><span className={`status-pill status-${source.status.toLowerCase()}`}>{source.status.replaceAll("_", " ")}</span></div>
              <h3>{source.originalUrl ? <a href={source.originalUrl} target="_blank" rel="noreferrer">{source.title} ↗</a> : source.title}</h3>
              <p>{source.description || source.publisher || "No private context added yet."}</p>
              {source.files.map((file) => <div className="source-file-row" key={file.id}>{file.scanState === "CLEARED" ? <a className="source-file" href={apiUrl(`/files/${file.id}/content`)} target="_blank" rel="noreferrer">↳ {file.originalName} <small>{(file.sizeBytes / 1024).toFixed(0)} KB</small></a> : <span className="source-file source-file-blocked">↳ {file.originalName} <small>{file.scanState === "UNAVAILABLE" ? "Scanning unavailable" : file.scanState === "REJECTED" ? "Rejected" : file.scanState === "FAILED" ? "Scan failed" : "Scan pending"} · {(file.sizeBytes / 1024).toFixed(0)} KB</small></span>}<button className="text-button" onClick={() => void deleteFile(file.id, file.originalName)} disabled={busy}>Delete</button></div>)}
              <label className="file-picker">＋ Add a private file<input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.docx" onChange={(event) => void uploadFile(source.id, event)} /></label>
            </article>)}</div>}
        </section>}
        {tab === "notes" && <section className="research-content">
          <div className="research-content-heading"><div><h2>Research notes</h2><p>Working notes stay private to this investigation.</p></div></div>
          <form className="inline-create-form" onSubmit={createNote}><label>Note title<input name="title" required maxLength={180} placeholder="A lead, an open question, a detail to verify" /></label><label>Private note<textarea name="content" required maxLength={50000} rows={5} placeholder="Write it down while it’s fresh…" /></label><label className="e2e-option"><input type="checkbox" checked={newNoteEncrypted} onChange={(event) => setNewNoteEncrypted(event.target.checked)} /><span><b>Encrypt on this device</b><small>The server stores only ciphertext. The key remains in this browser.</small></span></label><button className="button button-dark button-small" disabled={busy}>{busy ? "Saving…" : "Save private note"} <span>＋</span></button></form>
          {notes.length > 0 && <div className="notes-list">{notes.map((note) => <article className="note-card" key={note.id}><div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", justifyContent: "space-between" }}><span className="eyebrow">PRIVATE NOTE · {new Date(note.updatedAt).toLocaleDateString()}</span>{note.e2eCiphertext && <span className="tn-badge tn-badge-ok" title="Stored only as AES-256-GCM ciphertext; key resides on this device">🔒 Encrypted on this device</span>}</div>{editingNote === note.id ? <form className="modal-form note-edit-form" onSubmit={updateNote}><label>Note title<input value={noteDraft.title} required maxLength={180} onChange={(event) => setNoteDraft({ ...noteDraft, title: event.target.value })} /></label><label>Private note<textarea value={noteDraft.content} required maxLength={50000} rows={5} onChange={(event) => setNoteDraft({ ...noteDraft, content: event.target.value })} /></label><button className="button button-dark button-small" disabled={busy}>Save note</button><button type="button" className="text-button" onClick={() => setEditingNote("")}>Cancel</button></form> : <><h3>{note.title}</h3><p>{note.content}</p>{note.content === "This encrypted note could not be opened on this device." && <p style={{ fontSize: "0.8rem", marginTop: "0.4rem" }}><Link href="/settings#linked-accounts" style={{ color: "var(--accent-signal)", textDecoration: "underline" }}>Import your private-key backup in Settings ↗</Link></p>}{note.authorId === user?.id && <div className="note-actions"><button className="text-button" onClick={() => { setEditingNote(note.id); setNoteDraft({ title: note.title, content: note.content }); }}>Edit</button><button className="text-button" onClick={() => void deleteNote(note.id)}>Delete</button></div>}</>}</article>)}</div>}
        </section>}
        {tab === "timeline" && <section className="research-content">
          <div className="research-content-heading"><div><h2>Investigation timeline</h2><p>Keep a dated record of what happened and when.</p></div></div>
          <form className="inline-create-form" onSubmit={createTimeline}><div className="form-row"><label>Event title<input name="title" required maxLength={180} placeholder="What happened?" /></label><label>Date<input type="date" name="occurredAt" required /></label></div><label>Details<textarea name="description" maxLength={5000} rows={2} placeholder="Context and relevant details…" /></label><button className="button button-dark button-small" disabled={busy}>{busy ? "Saving…" : "Add event"} <span>＋</span></button></form>
          {timeline.length > 0 ? <div className="timeline-list">{timeline.map((entry) => <article key={entry.id} className="timeline-entry"><time>{new Date(entry.occurredAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time><span /><div><h3>{entry.title}</h3><p>{entry.description}</p></div></article>)}</div> : <div className="workspace-empty"><span>⌁</span><div><b>The sequence is yours to build.</b><p>Add events as you verify dates and develop the story.</p></div></div>}
        </section>}
        {tab === "collaboration" && <section className="research-content">
          <div className="research-content-heading"><div><h2>Collaborators & activity</h2><p>Manage authorized access and review investigation changes.</p></div></div>
          {investigation.ownerId === user?.id && <form className="inline-create-form" onSubmit={addMember}>
            <div className="form-row">
              <label>Account email<input name="email" type="email" required maxLength={254} placeholder="member@example.com" /></label>
              <label>Role<select name="role" defaultValue="CONTRIBUTOR"><option value="CONTRIBUTOR">Contributor</option><option value="EDITOR">Editor</option><option value="READER">Reader</option></select></label>
            </div>
            <button className="button button-dark button-small" disabled={busy}>{busy ? "Saving…" : "Add collaborator"} <span>＋</span></button>
          </form>}
          <div className="member-list">{members.map((member) => <article className="member-row" key={member.id}><span className="avatar">{member.name.slice(0, 1).toUpperCase()}</span><div><b>{member.name}</b><small>@{member.username} · {member.role}</small></div>{investigation.ownerId === user?.id && member.id !== user?.id && <button className="text-button" onClick={() => void removeMember(member.id, member.name)} disabled={busy}>Remove</button>}</article>)}</div>
          <div className="activity-list"><span className="eyebrow">RECENT ACTIVITY</span>{activities.length === 0 ? <p>No recorded investigation activity yet.</p> : activities.map((activity) => <article key={activity.id}><b>{activity.actor.name}</b><span>{activity.action.replaceAll("_", " ").toLowerCase()}</span>{activity.detail && <small>{activity.detail}</small>}<time>{new Date(activity.createdAt).toLocaleString()}</time></article>)}</div>
        </section>}
      </main>
    </div>
  );
}
