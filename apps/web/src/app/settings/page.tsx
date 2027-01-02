"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState, type ChangeEvent } from "react";
import { ApiError, api, apiUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { exportPrivateKeyBackup, importPrivateKeyBackup } from "@/lib/e2e";
import { publicMediaUrl } from "@/lib/media";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Session = {
  id: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
};
type PublicationMember = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
};
type OwnedPublication = {
  id: string;
  name: string;
  members: PublicationMember[];
  memberEmail: string;
};

type DataExport = { id: string; format: string; status: string; checksum: string; fileCount: number; expiresAt: string | null; completedAt: string | null; createdAt: string; downloadAvailable: boolean };

function providerErrorMessage(code: string | null): string {
  if (code === "github_email") return "GitHub did not provide a verified primary email. Reauthorize and grant email access, or choose another sign-in method.";
  if (code === "github_conflict") return "That GitHub account is already linked elsewhere or its email belongs to another account. Sign in to the intended account and try again.";
  if (code === "github_cancelled") return "GitHub authorization was cancelled. No account changes were made.";
  if (code === "github_signup_disabled") return "New account registration is disabled. Sign in to an existing account first.";
  if (code === "github_failed") return "GitHub could not be linked. Try again or contact support if the problem continues.";
  return "";
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, refresh, signOut } = useAuth();
  const [profile, setProfile] = useState({ name: "", bio: "", avatarUrl: "", coverUrl: "", location: "", website: "", profileVisibility: "PUBLIC", showEmail: false, emailNotifications: true, inAppNotifications: true, securityNotifications: true, searchIndexing: true, publicAuthorAttribution: true });
  const [exports, setExports] = useState<DataExport[]>([]);
  const [deletionRequest, setDeletionRequest] = useState<{ id: string; state: string; graceEndsAt: string } | null>(null);
  const [exportFormat, setExportFormat] = useState("json");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [publications, setPublications] = useState<OwnedPublication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showAddedPassword, setShowAddedPassword] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sessionResult, publicationResult, exportResult, deletionResult] = await Promise.all([
        api<{ sessions: Session[] }>("/auth/sessions"),
        api<{ publications: { id: string; name: string; createdById: string }[] }>("/publications"),
        api<{ exports: DataExport[] }>("/auth/account/export"),
        api<{ request: { id: string; state: string; graceEndsAt: string } | null }>("/auth/account/deletion-request")
      ]);
      const owned = publicationResult.publications.filter((publication) => publication.createdById === user?.id);
      const withMembers = await Promise.all(owned.map(async (publication) => {
        const result = await api<{ members: PublicationMember[] }>(`/publications/${publication.id}/members`);
        return { ...publication, members: result.members, memberEmail: "" };
      }));
      setSessions(sessionResult.sessions);
      setPublications(withMembers);
      setExports(exportResult.exports);
      setDeletionRequest(deletionResult.request);
      setError("");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Account settings could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    const oauthError = new URLSearchParams(window.location.search).get("oauthError");
    if (oauthError) setError(providerErrorMessage(oauthError));
    if (!authLoading && user) {
      setProfile({
        name: user.name,
        bio: user.bio || "",
        avatarUrl: user.avatarUrl || "",
        coverUrl: user.coverUrl || "",
        location: user.location || "",
        website: user.website || "",
        profileVisibility: user.profileVisibility || "PUBLIC",
        showEmail: Boolean(user.showEmail),
        emailNotifications: user.emailNotifications !== false,
        inAppNotifications: user.inAppNotifications !== false,
        securityNotifications: user.securityNotifications !== false,
        searchIndexing: user.searchIndexing !== false,
        publicAuthorAttribution: user.publicAuthorAttribution !== false
      });
      void load();
    } else if (!authLoading && !user) {
      router.replace("/signin");
    }
  }, [authLoading, user, load, router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("profile");
    setError("");
    setNotice("");
    try {
      const result = await api<{ user: typeof profile }>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(profile)
      });
      setProfile((current) => ({ ...current, name: result.user.name, bio: result.user.bio, avatarUrl: result.user.avatarUrl || "" }));
      await refresh();
      setNotice("Profile changes saved.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Profile changes could not be saved.");
    } finally {
      setBusy("");
    }

  }

  async function uploadProfileImage(slot: "avatar" | "cover", event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(`image-${slot}`);
    setError("");
    setNotice("");
    const form = new FormData();
    form.append("file", file);
    try {
      const result = await api<{ media: { url: string } }>(`/media/profile/${slot}`, { method: "POST", body: form });
      setProfile((current) => ({ ...current, [slot === "avatar" ? "avatarUrl" : "coverUrl"]: result.media.url }));
      await refresh();
      setNotice(`${slot === "avatar" ? "Profile photo" : "Cover image"} uploaded.`);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The image could not be uploaded.");
    } finally {
      setBusy("");
      input.value = "";
    }
  }

  async function savePreferences() {
    setBusy("profile");
    setError("");
    setNotice("");
    try {
      await api("/auth/me", { method: "PATCH", body: JSON.stringify(profile) });
      await refresh();
      setNotice("Privacy and notification preferences saved.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Preferences could not be saved.");
    } finally {
      setBusy("");
    }
  }

  async function switchAccount() {
    setBusy("switch");
    setError("");
    try {
      await signOut();
      window.location.assign(apiUrl("/auth/google"));
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not safely switch accounts.");
      setBusy("");
    }
  }

  async function revokeSession(session: Session) {
    setBusy(session.id);
    setError("");
    try {
      if (session.current) {
        await signOut();
        router.replace("/signin");
        return;
      }
      await api(`/auth/sessions/${session.id}`, { method: "DELETE" });
      await load();
      setNotice("Session signed out.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "That session could not be signed out.");
    } finally {
      setBusy("");
    }
  }

  async function logoutAll() {
    setBusy("logout-all");
    setError("");
    try {
      await api("/auth/logout-all", { method: "POST" });
      await signOut();
      router.replace("/signin");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out all sessions.");
      setBusy("");
    }
  }

  async function signOutAndReturn() {
    try {
      await signOut();
      router.replace("/signin");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out. Please try again.");
    }

  }

  async function requestExport() {
    setBusy("export");
    setError("");
    setNotice("");
    try {
      const response = await fetch(apiUrl("/auth/account/export"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format: exportFormat })
      });
      if (!response.ok) throw new ApiError((await response.text()) || "Export failed", response.status);
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const filename = disposition.match(/filename=\"([^\"]+)\"/)?.[1] || `thanatos-export.${exportFormat === "markdown" ? "md" : exportFormat}`;
      downloadBlob(blob, filename);
      setNotice("Your THANATOS data export has been downloaded.");
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The data export could not be generated.");
    } finally {
      setBusy("");
    }
  }

  async function downloadSavedExport(item: DataExport) {
    setBusy(`export-${item.id}`);
    setError("");
    try {
      const response = await fetch(apiUrl(`/auth/account/export/${item.id}`), { credentials: "include" });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { error?: string } | null;
        throw new ApiError(body?.error || "The saved export could not be downloaded.", response.status);
      }
      const blob = await response.blob();
      const filename = `thanatos-export-${item.id}.${item.format === "markdown" ? "md" : item.format}`;
      downloadBlob(blob, filename);
      setNotice("Your saved THANATOS export has been downloaded.");
      await load();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The saved data export could not be downloaded.");
    } finally {
      setBusy("");
    }
  }

  async function cancelDeletion() {
    setBusy("cancel-deletion");
    setError("");
    try {
      await api("/auth/account/deletion-request/cancel", { method: "POST", body: "{}" });
      setDeletionRequest(null);
      setNotice("Deletion cancelled. Your account remains active.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Deletion could not be cancelled.");
    } finally {
      setBusy("");
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("newPassword") || "");
    const confirmation = String(form.get("confirmation") || "");
    if (newPassword !== confirmation) {
      setError("New passwords do not match.");
      return;
    }

    setBusy("change-password");
    setError("");
    setNotice("");
    try {
      const result = await api<{ message: string }>("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: form.get("currentPassword"),
          newPassword
        })
      });
      event.currentTarget.reset();
      await signOut();
      setNotice(result.message);
      router.replace("/signin");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Password could not be changed.");
    } finally {
      setBusy("");
    }
  }

  async function addPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmation") || "");
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setBusy("add-password");
    setError("");
    setNotice("");
    try {
      const result = await api<{ message: string }>("/auth/add-password", {
        method: "POST",
        body: JSON.stringify({ password, confirmation })
      });
      formElement.reset();
      await refresh();
      setNotice(result.message);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Password could not be added. Reload settings to check the account status.");
    } finally {
      setBusy("");
    }
  }

  async function changeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy("change-email");
    setError("");
    setNotice("");
    try {
      const result = await api<{ message: string }>("/auth/email-change", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
      });
      event.currentTarget.reset();
      setNotice(result.message);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Email change could not be requested.");
    } finally {
      setBusy("");
    }
  }

  async function disconnectProvider(provider: "google" | "github" | "ieee") {
    setBusy(`disconnect-${provider}`);
    setError("");
    try {
      await api(`/auth/linked-accounts/${provider}`, { method: "DELETE" });
      await refresh();
      setNotice(`${provider === "ieee" ? "IEEE" : provider[0].toUpperCase() + provider.slice(1)} disconnected.`);
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The connected account could not be disconnected.");
    } finally {
      setBusy("");
    }
  }

  async function addMember(publicationId: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    setBusy(`member:${publicationId}`);
    setError("");
    try {
      await api(`/publications/${publicationId}/members`, {
        method: "POST",
        body: JSON.stringify({ email, role: form.get("role") })
      });
      await load();
      setNotice("Publication member added.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not add that publication member.");
    } finally {
      setBusy("");
    }
  }

  async function changeMemberRole(publicationId: string, memberId: string, role: string) {
    setBusy(`member-role:${memberId}`);
    setError("");
    try {
      await api(`/publications/${publicationId}/members/${memberId}`, {
        method: "PATCH",
        body: JSON.stringify({ role })
      });
      await load();
      setNotice("Publication role updated.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "That publication role could not be updated.");
    } finally {
      setBusy("");
    }
  }

  async function removeMember(publicationId: string, member: PublicationMember) {
    if (!window.confirm(`Remove ${member.name} from this publication?`)) return;
    setBusy(`member-remove:${member.id}`);
    setError("");
    try {
      await api(`/publications/${publicationId}/members/${member.id}`, { method: "DELETE" });
      await load();
      setNotice("Publication member removed.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "That publication member could not be removed.");
    } finally {
      setBusy("");
    }
  }

  async function transferOwnership(publicationId: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(`transfer:${publicationId}`);
    setError("");
    try {
      await api(`/publications/${publicationId}/transfer`, {
        method: "POST",
        body: JSON.stringify({ userId: form.get("userId") })
      });
      await load();
      setNotice("Publication ownership transferred.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Publication ownership could not be transferred.");
    } finally {
      setBusy("");
    }
  }

  async function exportEncryptedKey() {
    const passphrase = window.prompt("Create a recovery passphrase (at least 12 characters)");
    if (!passphrase) return;
    setBusy("private-key-export");
    setError("");
    try {
      const backup = await exportPrivateKeyBackup(passphrase);
      await navigator.clipboard.writeText(backup).catch(() => undefined);
      const download = new Blob([backup], { type: "text/plain;charset=utf-8" });
      downloadBlob(download, "thanatos-private-key-backup.txt");
      setNotice("Encrypted private-key backup downloaded and copied to the clipboard when available.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Private-key backup could not be created.");
    } finally {
      setBusy("");
    }
  }

  async function importEncryptedKey() {
    const backup = window.prompt("Paste your THANATOS-PRIVATE-KEY backup");
    if (!backup) return;
    setBusy("private-key-import");
    setError("");
    try {
      await importPrivateKeyBackup(backup);
      setNotice("Private-key backup imported. Encrypted notes can now be opened on this device.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Private-key backup could not be imported.");
    } finally {
      setBusy("");
    }
  }

  async function deleteAccount() {
    const password = window.prompt("Re-enter your password to begin account deletion.");
    if (!password) return;
    const confirmed = window.confirm("Delete this account after a seven-day grace period? Published attribution will be preserved. You may cancel during the grace period.");
    if (!confirmed) return;
    setBusy("delete");
    setError("");
    try {
      const result = await api<{ request: { id: string; state: string; graceEndsAt: string } }>("/auth/account/deletion-request", {
        method: "POST",
        body: JSON.stringify({ password, confirmation: "DELETE MY ACCOUNT", reason: "User initiated account deletion" })
      });
      setDeletionRequest(result.request);
      setNotice("Deletion requested. Your account remains active during the seven-day grace period.");
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "The account could not be deleted.");
      setBusy("");
    }
  }

  if (authLoading || loading) return <div className="page-loading">Loading account settings…</div>;
  if (!user) return <div className="page-loading">Sign in to manage your account.</div>;

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="overview" />
      <main className="workspace-main settings-main">
        <div className="workspace-topline"><span>YOUR ACCOUNT <b>/</b> SETTINGS</span><span>PRIVATE <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR ACCOUNT</span><h1>Profile &amp; <em>security.</em></h1><p>Manage your public byline, sessions, and publication access.</p></div></section>
        <nav className="settings-section-nav" aria-label="Account settings"><a href="#profile">Profile</a><a href="#privacy">Privacy</a><a href="#export">Data export</a><a href="#security">Security</a><a href="#deletion">Deletion</a></nav>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {notice && <div className="notice notice-success" role="status">{notice}</div>}

        <section id="profile" className="settings-card settings-profile-card">
          <div className="settings-card-heading"><div><span className="eyebrow">PUBLIC PROFILE</span><h2>How readers see you</h2></div><Link href={`/authors/${user.username}`}>View profile ↗</Link></div>
          <form className="settings-form" onSubmit={saveProfile}>
            <label>Display name<input value={profile.name} required minLength={2} maxLength={100} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
            <label>Profile photo URL <span className="optional-label">HTTPS ONLY</span><input type="url" value={profile.avatarUrl} onChange={(event) => setProfile({ ...profile, avatarUrl: event.target.value })} placeholder="https://…" /></label>
            <label>Upload profile photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadProfileImage("avatar", event)} disabled={busy === "image-avatar"} /><small>JPEG, PNG, or WebP · 5 MB max · security scan required</small></label>
            {profile.avatarUrl && <img className="profile-image-preview" src={publicMediaUrl(profile.avatarUrl)} alt="Profile photo preview" />}
            <label>Cover image URL <span className="optional-label">HTTPS ONLY</span><input type="url" value={profile.coverUrl} onChange={(event) => setProfile({ ...profile, coverUrl: event.target.value })} placeholder="https://…" /></label>
            <label>Upload cover image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadProfileImage("cover", event)} disabled={busy === "image-cover"} /><small>JPEG, PNG, or WebP · 5 MB max · security scan required</small></label>
            {profile.coverUrl && <img className="profile-image-preview profile-cover-preview" src={publicMediaUrl(profile.coverUrl)} alt="Profile cover preview" />}
            <label>Short biography<textarea value={profile.bio} maxLength={500} rows={4} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} placeholder="A few sentences about your reporting." /></label>
            <div className="settings-form-row">
              <label>Location<input value={profile.location} maxLength={120} onChange={(event) => setProfile({ ...profile, location: event.target.value })} placeholder="City, region" /></label>
              <label>Website<input type="url" value={profile.website} maxLength={2048} onChange={(event) => setProfile({ ...profile, website: event.target.value })} placeholder="https://…" /></label>
            </div>
            <label>Public profile visibility<select value={profile.profileVisibility} onChange={(event) => setProfile({ ...profile, profileVisibility: event.target.value })}><option value="PUBLIC">Public</option><option value="UNLISTED">Unlisted</option><option value="PRIVATE">Private</option></select></label>
            <label className="settings-check"><input type="checkbox" checked={profile.showEmail} onChange={(event) => setProfile({ ...profile, showEmail: event.target.checked })} /><span><b>Show email on public profile</b><small>Off by default. Public email addresses can be collected by automated systems.</small></span></label>
            <button className="button button-dark button-small" disabled={busy === "profile"}>{busy === "profile" ? "Saving…" : "Save profile"}</button>
          </form>
          <div className="settings-readonly"><span>Email address</span><b>{user.email}</b><small>Email is read-only here; it is used for sign-in and account recovery.</small></div>
        </section>

        <section id="privacy" className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">PRIVACY AND NOTIFICATIONS</span><h2>Control what is shared</h2></div></div>
          <p className="settings-help">These preferences govern public attribution, discovery, and notification delivery. Private workspace access is enforced separately by the API.</p>
          <div className="settings-preference-list">
            {([
              ["emailNotifications", "Email notifications", "Receive editorial and account messages by email."],
              ["inAppNotifications", "In-app notifications", "Receive submission, review, and collaboration updates."],
              ["securityNotifications", "Security notifications", "Receive alerts about sign-ins and account changes."],
              ["searchIndexing", "Search-engine indexing", "Allow public author and content pages to be indexed."],
              ["publicAuthorAttribution", "Public author attribution", "Keep your name attached to published work."]
            ] as const).map(([key, label, help]) => <label className="settings-check" key={key}><input type="checkbox" checked={profile[key]} onChange={(event) => setProfile({ ...profile, [key]: event.target.checked })} /><span><b>{label}</b><small>{help}</small></span></label>)}
          </div>
          <button className="button button-dark button-small" onClick={() => void savePreferences()} disabled={busy === "profile"}>{busy === "profile" ? "Saving…" : "Save preferences"}</button>
        </section>

        <section id="export" className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">DATA PORTABILITY</span><h2>Export my THANATOS data</h2></div></div>
          <p className="settings-help">Download the account data and work you are authorized to access, including private drafts, research metadata, submissions, bookmarks, follows, references, and revision history. Other users&apos; private information is excluded.</p>
          <div className="settings-export-controls">
            <label>Export format<select value={exportFormat} onChange={(event) => setExportFormat(event.target.value)}><option value="json">JSON — structured archive</option><option value="markdown">Markdown — readable documents</option><option value="csv">CSV — tabular content</option><option value="html">HTML — browsable archive</option><option value="zip">ZIP — complete organized archive</option></select></label>
            <button className="button button-dark button-small" onClick={() => void requestExport()} disabled={busy === "export"}>{busy === "export" ? "Preparing…" : "Export my data"} <span>↓</span></button>
          </div>
          {exports.length > 0 && <div className="settings-export-list"><span className="eyebrow">RECENT EXPORTS</span>{exports.map((item) => <div key={item.id}><span><b>{item.format.toUpperCase()}</b><small>{new Date(item.createdAt).toLocaleString()} · {item.fileCount} file(s) · {item.status}{item.expiresAt ? ` · expires ${new Date(item.expiresAt).toLocaleString()}` : ""}</small></span><code>{item.checksum}</code>{item.downloadAvailable && <button className="button button-outline button-small" onClick={() => void downloadSavedExport(item)} disabled={busy === `export-${item.id}`}>{busy === `export-${item.id}` ? "Preparing…" : "Download again"}</button>}</div>)}</div>}
        </section>

        <section id="linked-accounts" className="settings-card">
          <div className="settings-card-heading">
            <div><span className="eyebrow">DEVICE-SIDE ENCRYPTION</span><h2>Private-key recovery backup</h2></div>
          </div>
          <p className="settings-help">Device-encrypted private notes and direct messages use a browser-held AES-256-GCM key stored in IndexedDB (`lib/e2e.ts`). The server stores only ciphertext, nonce, and algorithm. Export an encrypted passphrase-protected backup to move that key to another browser or share access with a trusted recipient. Your passphrase is never sent to THANATOS.</p>
          <div className="settings-actions">
            <button className="button button-outline button-small" onClick={() => void exportEncryptedKey()} disabled={busy === "private-key-export"}>{busy === "private-key-export" ? "Preparing…" : "Export encrypted key"} <span>↓</span></button>
            <button className="text-button" onClick={() => void importEncryptedKey()} disabled={busy === "private-key-import"}>{busy === "private-key-import" ? "Importing…" : "Import backup"} </button>
          </div>
        </section>

        <section id="security" className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">CONNECTED SIGN-IN</span><h2>Linked accounts</h2></div></div>
          <div className="settings-linked-list">
            <div><b>Google</b><span>{user.linkedAccounts?.google ? "Connected" : "Not connected"}</span></div>
            <div><b>GitHub</b><span>{user.linkedAccounts?.github ? "Connected" : "Not connected"}</span></div>
            <div><b>IEEE</b><span>{user.linkedAccounts?.ieee ? "Connected" : "Not connected"}</span></div>
            <div><b>Email and password</b><span>{user.linkedAccounts?.password ? "Enabled" : "Not enabled"}</span></div>
          </div>
          <p className="settings-help">Signing in with a provider resumes the account already linked to that provider. Accounts are never merged just because their email addresses match; connect a provider explicitly while signed in to attach it to this account.</p>
          <div className="settings-actions">
            {!user.linkedAccounts?.google && <a className="button button-outline button-small" href={apiUrl("/auth/google/link")}>Connect Google <span>↗</span></a>}
            {!user.linkedAccounts?.github && <a className="button button-outline button-small" href={apiUrl("/auth/github/link")}>Connect GitHub <span>↗</span></a>}
            {!user.linkedAccounts?.ieee && <a className="button button-outline button-small" href={apiUrl("/auth/ieee/link")}>Connect IEEE <span>↗</span></a>}
            {user.linkedAccounts?.google && <button className="button button-outline button-small" onClick={() => void switchAccount()} disabled={busy === "switch"}>{busy === "switch" ? "Opening Google…" : "Switch Google account"} <span>↗</span></button>}
            <button className="text-button" onClick={() => void signOutAndReturn()}>Sign out</button>
          </div>
        </section>

        <section id="identity" className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">EMAIL IDENTITY</span><h2>Change email address</h2></div></div>
          <p className="settings-help">We send a verification link to the new address. The change is applied only after verification, and existing sessions are revoked.</p>
          <form className="settings-form" onSubmit={changeEmail}>
            <label>New email address<input type="email" name="email" required maxLength={254} /></label>
            <label>Current password<input type="password" name="password" required autoComplete="current-password" /></label>
            <button className="button button-dark button-small" disabled={busy === "change-email"}>{busy === "change-email" ? "Sending…" : "Verify new email"}</button>
          </form>
          <div className="settings-provider-actions">
            {(["google", "github", "ieee"] as const).filter((provider) => user.linkedAccounts?.[provider]).map((provider) => <button className="text-button" key={provider} onClick={() => void disconnectProvider(provider)} disabled={busy === `disconnect-${provider}`}>Disconnect {provider === "ieee" ? "IEEE" : provider}</button>)}
          </div>
        </section>

        {user.linkedAccounts?.password && <section className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">PASSWORD SECURITY</span><h2>Change password</h2></div></div>
          <form className="settings-form" onSubmit={changePassword}>
            <label>Current password<input name="currentPassword" type="password" required minLength={1} maxLength={128} autoComplete="current-password" /></label>
            <label>New password<input name="newPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
            <label>Confirm new password<input name="confirmation" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
            <button className="button button-dark button-small" disabled={busy === "change-password"}>{busy === "change-password" ? "Changing…" : "Change password"}</button>
          </form>
        </section>}
        {!user.linkedAccounts?.password && <section id="add-password" className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">PASSWORD SECURITY</span><h2>Add password</h2></div></div>
          <p className="settings-help">Add email-and-password sign-in to this account. For your security, this action is available for ten minutes after signing in; if that window has passed, sign in again with your connected provider.</p>
          <form className="settings-form" onSubmit={addPassword}>
            <label>New password<input name="password" type={showAddedPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" /></label>
            <label>Confirm new password<input name="confirmation" type={showAddedPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" /></label>
            <button className="text-button" type="button" onClick={() => setShowAddedPassword((visible) => !visible)} aria-pressed={showAddedPassword}>{showAddedPassword ? "Hide passwords" : "Show passwords"}</button>
            <p className="settings-help">Use 12–128 characters. Your password is stored as a secure hash.</p>
            <button className="button button-dark button-small" disabled={busy === "add-password"}>{busy === "add-password" ? "Adding…" : "Add password"}</button>
          </form>
        </section>}

        <section className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">SESSION SECURITY</span><h2>Active sessions</h2></div><button className="button button-outline button-small" onClick={() => void logoutAll()} disabled={busy === "logout-all"}>{busy === "logout-all" ? "Signing out…" : "Sign out all"}</button></div>
          {sessions.length === 0 ? <p className="settings-help">No active sessions were found. Sign in again if this looks unexpected.</p> : <div className="settings-session-list">
            {sessions.map((session) => <div className="settings-session" key={session.id}>
              <div><b>{session.current ? "This session" : "Signed-in session"}{session.current && <span className="status-pill status-published">CURRENT</span>}</b><small>Last used {new Date(session.lastUsedAt).toLocaleString()} · Expires {new Date(session.expiresAt).toLocaleString()}</small></div>
              <button className="text-button" onClick={() => void revokeSession(session)} disabled={busy === session.id}>{session.current ? "Sign out" : "Revoke"}</button>
            </div>)}
          </div>}
        </section>

        <section className="settings-card">
          <div className="settings-card-heading"><div><span className="eyebrow">PUBLICATION OWNERSHIP</span><h2>Teams you own</h2></div></div>
          {publications.length === 0 ? <p className="settings-help">You do not own any publications. You can delete your account without transferring a publication.</p> : publications.map((publication) => {
            const eligible = publication.members.filter((member) => member.id !== user.id && (member.role === "OWNER" || member.role === "EDITOR"));
            return <article className="settings-publication" key={publication.id}>
              <h3>{publication.name}</h3>
              <form className="settings-form settings-member-form" onSubmit={(event) => void addMember(publication.id, event)}>
                <label>Add an existing THANATOS account by email<input type="email" name="email" required /></label>
                <label>Role<select name="role" defaultValue="EDITOR"><option value="EDITOR">Editor</option><option value="CONTRIBUTOR">Contributor</option><option value="READER">Reader</option></select></label>
                <button className="button button-outline button-small" disabled={busy === `member:${publication.id}`}>Add member</button>
              </form>
              <div className="settings-member-list" aria-label={`${publication.name} members`}>
                {publication.members.map((member) => <div className="settings-member-row" key={member.id}>
                  <span><b>{member.name}</b><small>{member.email}</small></span>
                  {member.role === "OWNER" ? <span className="settings-owner-role">Owner</span> : <>
                    <select aria-label={`Role for ${member.name}`} value={member.role} disabled={busy === `member-role:${member.id}`} onChange={(event) => void changeMemberRole(publication.id, member.id, event.target.value)}>
                      <option value="EDITOR">Editor</option><option value="CONTRIBUTOR">Contributor</option><option value="READER">Reader</option>
                    </select>
                    <button className="text-button" onClick={() => void removeMember(publication.id, member)} disabled={busy === `member-remove:${member.id}`}>Remove</button>
                  </>}
                </div>)}
              </div>
              {eligible.length > 0 ? <form className="settings-transfer-form" onSubmit={(event) => void transferOwnership(publication.id, event)}>
                <label>Transfer ownership to<select name="userId" required defaultValue=""><option value="" disabled>Choose an owner or editor</option>{eligible.map((member) => <option key={member.id} value={member.id}>{member.name} (@{member.username}) · {member.role.toLowerCase()}</option>)}</select></label>
                <button className="button button-outline button-small" disabled={busy === `transfer:${publication.id}`}>Transfer</button>
              </form> : <p className="settings-help">Add an active account as an editor, then transfer ownership before deleting this account.</p>}
            </article>;
          })}
        </section>

        <section id="deletion" className="settings-card settings-danger-card">
          <div className="settings-card-heading"><div><span className="eyebrow">IRREVERSIBLE</span><h2>Delete account</h2></div></div>
          <p>Deletion starts a seven-day grace period. During that time you can cancel and restore full access. Transfer every publication you own first; orphaned publications are never deleted automatically.</p>
          <ul className="settings-consequence-list"><li>Private investigations, notes, sources, files, drafts, and preferences are removed or anonymized.</li><li>Published content remains available where required for public-record integrity, with attribution preserved or anonymized according to policy.</li><li>Comments and collaborative records are retained only where needed for other users&apos; work.</li><li>Backups may retain encrypted remnants until their normal expiry cycle.</li></ul>
          {deletionRequest ? <div className="settings-deletion-state"><b>Deletion scheduled</b><p>State: {deletionRequest.state.replaceAll("_", " ")} · Grace period ends {new Date(deletionRequest.graceEndsAt).toLocaleString()}.</p><button className="button button-outline button-small" onClick={() => void cancelDeletion()} disabled={busy === "cancel-deletion"}>{busy === "cancel-deletion" ? "Cancelling…" : "Cancel deletion"}</button></div> : <button className="button button-danger button-small" onClick={() => void deleteAccount()} disabled={busy === "delete"}>{busy === "delete" ? "Requesting…" : "Request account deletion"}</button>}
        </section>
      </main>
    </div>
  );
}

export default SettingsPage;
