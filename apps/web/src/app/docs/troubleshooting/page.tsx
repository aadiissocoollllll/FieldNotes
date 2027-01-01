import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "Troubleshooting",
  description: "Symptom, cause, and resolution matrix for all known THANATOS account, editor, publishing, discovery, and deployment issues."
};

const issues = [
  {
    group: "Authentication & Access",
    id: "auth",
    rows: [
      ["Cannot sign in with valid email/password", "Email address has not been verified, or password signup is disabled in the environment.", "Complete the verification link sent during signup, request a resend, or confirm ALLOW_PASSWORD_SIGNUP=true."],
      ["GitHub/Google says email already exists", "OAuth providers never auto-merge accounts that share an email address.", "Sign in using your existing method first, open Settings → Linked accounts, and connect the provider while authenticated."],
      ["Redirected to /signin when opening /studio or /editorial-desk", "Session cookie (fieldnotes_session) is missing, expired, or blocked by cross-origin/SameSite rules.", "Sign in again, verify cookies are permitted for the origin, and ensure NEXT_PUBLIC_API_URL aligns with the proxied API origin."],
      ["HTTP 429 on login, reset, or verification", "Redis-backed auth rate limiter throttled repeated requests by IP or email.", "Wait for the rate-limit window to expire before retrying. Do not automate repeated auth submissions."]
    ]
  },
  {
    group: "Studio, Editor & Investigations",
    id: "studio",
    rows: [
      ["Draft changes disappear after refresh", "Browser navigated away before the API returned save confirmation.", "Wait for the green Saved timestamp indicator before leaving the editor; retry if Save failed is displayed."],
      ["Cannot access an investigation you believe exists", "Investigation access requires explicit InvestigationMember membership; publication roles do not grant access.", "Ask the investigation owner to add your account as a member via the investigation membership controls."],
      ["Source file upload fails or returns blocked", "Unsupported file signature, size limit violation, or storage/malware scanner rejection.", "Verify the file format and size, confirm object storage credentials are configured, and inspect the displayed API error."],
      ["Cover image does not render on cards", "Media route URL mismatch or missing NEXT_PUBLIC_API_URL rewrite.", "Upload JPEG, PNG, or WebP via POST /media/articles/:id/cover and confirm /api/v1/media/:id/content resolves."]
    ]
  },
  {
    group: "Publishing, Editorial Desk & Discovery",
    id: "publishing",
    rows: [
      ["Published button returns 409 conflict", "Publication-backed articles cannot be published until an Owner or Editor marks them APPROVED.", "Submit the draft to the publication, approve it inside /editorial-desk, then click Publish."],
      ["Published article missing from /discover", "Status is still DRAFT/SUBMITTED/APPROVED, publication/profile is non-public, or search filters exclude the record.", "Confirm status is PUBLISHED, clear active discovery filters, and check the direct articleHref() URL."],
      ["Editorial Desk queue is empty", "Signed-in account does not hold OWNER or EDITOR role in any publication, or no drafts have been submitted.", "Verify your role inside Settings → Publications and ensure contributors clicked Submit to editor."],
      ["Like, bookmark, or follow reverts immediately", "API mutation failed (401 expired session, 429 rate limit, or network outage) and optimistic UI rolled back cleanly.", "Read the inline status message, confirm you are signed in, and retry once connectivity stabilizes."]
    ]
  },
  {
    group: "Messaging, Build & Deployment",
    id: "deployment",
    rows: [
      ["Messages do not update instantaneously", "Direct messaging is persisted HTTP without WebSocket real-time push.", "Reopen the conversation or refresh /messages to fetch newly persisted messages."],
      ["API calls fail with network error or 502", "NEXT_PUBLIC_API_URL or THANATOS_API_INTERNAL_URL is unset or points to an unreachable host.", "Verify API /live and /ready health checks and check next.config.ts rewrites."],
      ["npm ci fails during deployment install", "package.json and root package-lock.json are out of sync.", "Regenerate the lockfile from the repository root and commit it alongside the manifest change."]
    ]
  }
];

export default function TroubleshootingPage() {
  return (
    <DocsShell
      eyebrow="TROUBLESHOOTING"
      title="Symptom → Cause → Resolution."
      lede="Diagnose observable failures across authentication, Studio, editorial review, public discovery, messaging, and deployments without guessing."
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Documentation", href: "/docs" },
        { label: "Troubleshooting" }
      ]}
      toc={issues.map((section) => ({ id: section.id, label: section.group }))}
      meta={[
        { label: "Categories", value: "04" },
        { label: "Support path", value: "/support/new (signed-in)" },
        { label: "SLA", value: "Pending operator confirmation" }
      ]}
      prev={{ label: "Account & security operations", href: "/docs/account" }}
      next={{ label: "Developers & API", href: "/developers" }}
    >
      <div className="t-doc-sections">
        {issues.map((section, idx) => (
          <section className="t-doc-section" id={section.id} key={section.id}>
            <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>
            <div>
              <h2>{section.group}</h2>
              <div className="t-table-wrap">
                <table className="t-table">
                  <thead>
                    <tr><th>Symptom</th><th>Likely cause</th><th>Resolution</th></tr>
                  </thead>
                  <tbody>
                    {section.rows.map(([symptom, cause, resolution]) => (
                      <tr key={symptom}>
                        <td><strong>{symptom}</strong></td>
                        <td>{cause}</td>
                        <td>{resolution}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ))}
      </div>
      <div className="t-callout t-callout-warn" style={{ marginTop: "1.5rem" }}>
        <strong>Reporting issues safely</strong>
        <p>When filing a ticket via <Link href="/support/new">/support/new</Link>, never include passwords, session cookies, reset tokens, verification links, or confidential source identities. Include the affected route, approximate time, and any visible error message or <code>x-request-id</code> header.</p>
      </div>
    </DocsShell>
  );
}
