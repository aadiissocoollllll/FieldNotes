import type { Metadata } from "next";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = {
  title: "Account & Security Operations",
  description: "Eleven account and security operations with requirements, flow, confirmation signals, and failure handling."
};

type AccountOp = {
  id: string;
  title: string;
  what: string;
  requirements: string;
  flow: string;
  confirmation: string;
  failure: string;
};

const operations: AccountOp[] = [
  {
    id: "op-register",
    title: "Account registration",
    what: "Creates a new unverified user record without starting an authenticated session.",
    requirements: "Valid email, display name, password ≥ 12 characters, and acceptance of Terms of Service and Privacy Policy. Production requires ALLOW_PUBLIC_SIGNUP=true and ALLOW_PASSWORD_SIGNUP=true.",
    flow: "Submit /signup → POST /auth/register normalizes the email, hashes the password, and transactionally creates the unverified user and single-use verification-token hash → sends the verification email.",
    confirmation: "The UI reports that a registration request was received. The API returns a delivery error rather than a success response if it cannot send the verification email.",
    failure: "403/400 if signup is disabled or input is invalid; 429 on rate limits; 503 if email delivery fails. The account remains unverified and can request a new link after delivery is restored."
  },
  {
    id: "op-verify",
    title: "Email verification",
    what: "Marks an account's email address verified so password sign-in is permitted.",
    requirements: "Valid, unexpired (30 min), single-use verification token sent during registration or resend.",
    flow: "Open /verify-email?token=... → frontend sends token to GET /auth/verify-email → API consumes token and marks email verified.",
    confirmation: "Verification confirmation screen enables navigation to /signin.",
    failure: "Expired or already-used tokens fail cleanly; request a fresh link via POST /auth/resend-verification."
  },
  {
    id: "op-signin",
    title: "Password sign-in & session creation",
    what: "Authenticates verified credentials and sets the HttpOnly session cookie (fieldnotes_session).",
    requirements: "Verified email account and matching password.",
    flow: "Submit /signin → POST /auth/login → API creates UserSession record → sets HttpOnly cookie → client refreshes /auth/me.",
    confirmation: "Header updates with your account avatar/menu and redirects to Studio or your requested next path.",
    failure: "401 for invalid credentials or unverified email; 429 if rate-limited by Redis auth limiter."
  },
  {
    id: "op-oauth",
    title: "OAuth sign-in & explicit account linking",
    what: "Signs in or links Google, GitHub, or IEEE identities when configured by the operator.",
    requirements: "Provider environment variables configured on API; verified primary email returned by provider. Linking requires an existing authenticated session.",
    flow: "Navigate to /auth/{provider} (or /auth/{provider}/link when signed in) → provider callback validates OAuth state cookie → attaches identity without auto-merging matching emails.",
    confirmation: "Settings → Linked accounts displays the provider as connected.",
    failure: "If email conflicts with an existing account, sign in with the existing method first and link explicitly inside /settings. Disconnecting requires another active sign-in method."
  },
  {
    id: "op-add-password",
    title: "Add a password to an OAuth account",
    what: "Adds email-and-password sign-in to the existing Google- or GitHub-linked account without creating a second account.",
    requirements: "Authenticated session created within the previous ten minutes; a matching password and confirmation of 12–128 characters.",
    flow: "Open Settings → Account → Security → Add password → submit POST /auth/add-password → API hashes and conditionally saves the password only when one is not already set.",
    confirmation: "Settings refresh to show email-and-password sign-in as enabled. The same account remains connected to its OAuth provider.",
    failure: "Unauthenticated or stale sessions must sign in again; mismatched or invalid passwords are rejected; an existing password is never overwritten."
  },
  {
    id: "op-reset",
    title: "Password reset & session invalidation",
    what: "Recovers account access and invalidates prior active sessions.",
    requirements: "Access to registered email address; new password ≥ 12 characters.",
    flow: "Submit /forgot-password → POST /auth/request-password-reset (generic response) → open emailed link → submit /reset-password → POST /auth/reset-password.",
    confirmation: "Success confirmation prompts sign-in with the new password; prior sessions are revoked.",
    failure: "Generic responses never reveal whether an email exists. Expired or reused reset tokens require starting a new request."
  },
  {
    id: "op-email-change",
    title: "Email address change",
    what: "Updates the primary account email after verifying ownership of the new address.",
    requirements: "Authenticated session and access to the new email inbox.",
    flow: "Submit new email from Settings → POST /auth/email-change → click verification link sent to new address → GET /auth/email-change/verify.",
    confirmation: "Account email updates only after verification succeeds.",
    failure: "Unverified requests leave the existing email unchanged; duplicate email addresses are rejected."
  },
  {
    id: "op-sessions",
    title: "Session inspection & revocation",
    what: "Lists active browser sessions and revokes individual sessions or signs out everywhere.",
    requirements: "Authenticated session.",
    flow: "Open /settings/security → GET /auth/sessions → revoke one via DELETE /auth/sessions/:id or revoke all via POST /auth/logout-all.",
    confirmation: "Revoked sessions disappear from the list and return 401 on subsequent API calls.",
    failure: "If revocation fails, verify connectivity and retry; avoid copying session cookies into logs or support messages."
  },
  {
    id: "op-privacy",
    title: "Profile visibility & privacy controls",
    what: "Controls public visibility (PUBLIC, PRIVATE, UNLISTED), showEmail, searchIndexing, and publicAuthorAttribution.",
    requirements: "Authenticated session.",
    flow: "Update preferences in /settings/privacy → PATCH /auth/me validates and persists settings.",
    confirmation: "Saved confirmation banner displays and public profile endpoints immediately enforce the new visibility.",
    failure: "400 validation errors specify the rejected field; reload to confirm stored server state."
  },
  {
    id: "op-export",
    title: "Account data export",
    what: "Requests and tracks structured exports of your account records.",
    requirements: "Authenticated session; worker/storage configuration for asynchronous export completion.",
    flow: "Open Settings → Data export → POST /auth/account/export → inspect job status via GET /auth/account/export and download via GET /auth/account/export/:id.",
    confirmation: "Export record appears in the history list with status and download identifier when ready.",
    failure: "If background queue or storage is unconfigured in a deployment, exports remain pending or report an operator error."
  },
  {
    id: "op-delete",
    title: "Account deletion request & cancellation",
    what: "Schedules account deletion with a grace period allowing cancellation before permanent removal.",
    requirements: "Authenticated session.",
    flow: "Submit deletion request in Settings → POST /auth/account/deletion-request → inspect via GET /auth/account/deletion-request → optionally cancel via POST /auth/account/deletion-request/cancel.",
    confirmation: "Deletion state banner shows pending status and cancellation control.",
    failure: "Permanent deletion SLA and backup expiration windows depend on operator configuration — Pending operator confirmation."
  }
];

export default function AccountOperationsPage() {
  return (
    <DocsShell
      eyebrow="ACCOUNT & SECURITY"
      title="Eleven account and security operations."
      lede="Reference sheet detailing what each account operation does, its requirements, exact API flow, confirmation signals, and failure handling."
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Documentation", href: "/docs" },
        { label: "Account & security" }
      ]}
      toc={operations.map((op, idx) => ({ id: op.id, label: `${String(idx + 1).padStart(2, "0")}. ${op.title}` }))}
      meta={[
        { label: "Operations", value: "11" },
        { label: "Session cookie", value: "fieldnotes_session (HttpOnly)" },
        { label: "Token TTL", value: "30 minutes (single-use)" }
      ]}
      prev={{ label: "Publishing lifecycle", href: "/docs/tutorials/publishing" }}
      next={{ label: "Troubleshooting matrix", href: "/docs/troubleshooting" }}
    >
      <div className="t-doc-sections">
        {operations.map((op, idx) => (
          <section className="t-doc-section" id={op.id} key={op.id}>
            <span className="t-doc-section-index">{String(idx + 1).padStart(2, "0")}</span>
            <div>
              <h2>{op.title}</h2>
              <div className="t-table-wrap">
                <table className="t-table">
                  <tbody>
                    <tr><td style={{ width: "160px" }}><strong>What it does</strong></td><td>{op.what}</td></tr>
                    <tr><td><strong>Requirements</strong></td><td>{op.requirements}</td></tr>
                    <tr><td><strong>Flow</strong></td><td>{op.flow}</td></tr>
                    <tr><td><strong>Confirmation</strong></td><td>{op.confirmation}</td></tr>
                    <tr><td><strong>Failure handling</strong></td><td>{op.failure}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ))}
      </div>
    </DocsShell>
  );
}
