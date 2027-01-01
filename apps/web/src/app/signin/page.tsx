"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { api, apiUrl, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeRelativeHref } from "@/lib/links";

export default function SignInPage() {
  const router = useRouter();
  const { user, loading, refresh, signOut } = useAuth();
  const [createAccount, setCreateAccount] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [nextPath, setNextPath] = useState("/studio");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationRequestReceived, setRegistrationRequestReceived] = useState(false);
  const [providers, setProviders] = useState({ google: false, github: false, ieee: false });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCreateAccount(params.get("create") === "1");
    setNextPath(safeRelativeHref(params.get("next"), "/studio"));
    const oauthErrors: Record<string, string> = {
      github_email: "GitHub did not provide a verified primary email. Reauthorize and grant email access, or choose another sign-in method.",
      github_conflict: "An account already uses this email or GitHub identity. Sign in to that account, then link GitHub in Settings.",
      github_signup_disabled: "New account registration is disabled. Sign in to an existing account first.",
      github_cancelled: "GitHub authorization was cancelled. You can sign in with email or try again.",
      github_failed: "GitHub sign-in could not be completed. Try again or use another sign-in method."
    };
    const oauthError = params.get("oauthError");
    if (oauthError && oauthErrors[oauthError]) setError(oauthErrors[oauthError]);
    void api<{ google: boolean; github: boolean; ieee: boolean }>("/auth/providers")
      .then(setProviders)
      .catch(() => {
        setProviders({ google: false, github: false, ieee: false });
        setError((current) => current || "Could not load configured sign-in providers. Reload to retry, or use the email form.");
      });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (createAccount && !agreedTerms) {
      setTermsError("You must agree to the Terms of Service and Privacy Policy before continuing.");
      return;
    }
    const form = new FormData(event.currentTarget);
    if (createAccount && form.get("password") !== form.get("confirmation")) {
      setError("Passwords do not match.");
      return;
    }
    setTermsError("");
    setBusy(true);
    setError("");
    setRegistrationRequestReceived(false);
    try {
      if (createAccount) {
        await api("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: form.get("name"),
            email: form.get("email"),
            username: form.get("username") || undefined,
            password: form.get("password"),
            acceptedTerms: true
          })
        });
        setRegistrationRequestReceived(true);
        return;
      } else {
        await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: form.get("email"),
            password: form.get("password")
          })
        });
      }
      await refresh();
      router.push(nextPath);
      router.refresh();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not connect to THANATOS. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function switchAccount() {
    setBusy(true);
    setError("");
    try {
      await signOut();
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : "Could not sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <Link href="/" className="auth-wordmark">THANATOS<span> / ACCOUNT ACCESS</span></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> PRIVATE WORKSPACE</span>
          <h1>Research the question. Preserve the <em>record.</em></h1>
          <p>A private workspace for sources, notes, and drafts, paired with a public publishing record grounded in attribution and visible corrections.</p>
        </div>
        <span className="auth-aside-footer">RESEARCH THE QUESTION. PRESERVE THE RECORD. PUBLISH THE KNOWLEDGE.</span>
      </div>
      <div className="auth-form-side">
        {!loading && user ? (
          <div className="auth-form-wrap">
            <span className="eyebrow"><span className="eyebrow-line" /> ACTIVE SESSION</span>
            <h2>Welcome back,<br /><em>{user.name}.</em></h2>
            <p className="auth-lede">Your account session is active. Continue to your workspace or return to the public record.</p>
            <div className="auth-signed-in-links">
              <Link className="button button-dark" href={nextPath}>Continue to workspace <span>↗</span></Link>
              <Link className="button button-outline" href="/">Home page <span>↗</span></Link>
              <Link className="button button-outline" href="/discover">Public record <span>↗</span></Link>
            </div>
            {error && <div className="notice notice-error" role="alert">{error}</div>}
            <p className="auth-toggle">Using another account? <button type="button" disabled={busy} onClick={() => void switchAccount()}>{busy ? "Signing out…" : "Sign out first"}</button></p>
          </div>
        ) : (
          <div className="auth-form-wrap">
            <span className="eyebrow"><span className="eyebrow-line" /> {createAccount ? "CREATE ACCOUNT" : "SIGN IN"}</span>
            <h2>{createAccount ? "Start your\nTHANATOS." : "Sign in to\nTHANATOS."}</h2>
            <p className="auth-lede">
              {createAccount
                ? "Create an account to open private investigations, use structured templates, and publish under your own byline or publication."
                : "Access your private workspace, drafts, editorial desk, and direct messages."}
            </p>
            {(providers.google || providers.github || providers.ieee) && (
              <div className="auth-provider-stack">
                {providers.google && (
                  <a className="auth-oauth-btn" href={apiUrl("/auth/google")}>
                    <span className="auth-oauth-icon" aria-hidden="true">G</span>
                    <span className="auth-oauth-label">Continue with Google</span>
                    <span className="auth-oauth-arrow" aria-hidden="true">→</span>
                  </a>
                )}
                {providers.github && (
                  <a className="auth-oauth-btn" href={apiUrl("/auth/github")}>
                    <span className="auth-oauth-icon" aria-hidden="true">GH</span>
                    <span className="auth-oauth-label">Continue with GitHub</span>
                    <span className="auth-oauth-arrow" aria-hidden="true">→</span>
                  </a>
                )}
                {providers.ieee && (
                  <a className="auth-oauth-btn" href={apiUrl("/auth/ieee")}>
                    <span className="auth-oauth-icon" aria-hidden="true">IE</span>
                    <span className="auth-oauth-label">Continue with IEEE</span>
                    <span className="auth-oauth-arrow" aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            )}
            {providers.github && (
              <p className="auth-provider-note">
                A new GitHub identity with a verified primary email can create an account when registration is enabled. To link GitHub to an existing account, sign in first and use Settings.{" "}
                <Link href="/docs/account">Account operations</Link>.
              </p>
            )}
            <div className="form-divider"><span /> WITH EMAIL <span /></div>
            <form className="auth-form" onSubmit={submit} noValidate={false}>
              {createAccount && (
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="auth-name">Full name</label>
                  <input id="auth-name" autoComplete="name" name="name" required minLength={2} maxLength={100} placeholder="Your name or byline" />
                </div>
              )}
              <div className="auth-field">
                <label className="auth-field-label" htmlFor="auth-email">Email address</label>
                <input id="auth-email" autoComplete="email" autoCapitalize="none" autoCorrect="off" name="email" type="email" required maxLength={254} placeholder="you@example.com" />
              </div>
              {createAccount && (
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="auth-username">
                    <span>Username</span>
                    <span style={{ opacity: 0.7 }}>Optional</span>
                  </label>
                  <input id="auth-username" autoComplete="username" name="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9_-]+" placeholder="your-byline" />
                </div>
              )}
              <div className="auth-field">
                <label className="auth-field-label" htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  autoComplete={createAccount ? "new-password" : "current-password"}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={createAccount ? 12 : 1}
                  maxLength={128}
                  placeholder={createAccount ? "At least 12 characters" : "Your password"}
                />
                <button className="text-button" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-pressed={showPassword}>
                  {showPassword ? "Hide password" : "Show password"}
                </button>
              </div>

              {createAccount && (
                <>
                  <div className="auth-field">
                    <label className="auth-field-label" htmlFor="auth-confirm-password">Confirm password</label>
                    <input
                      id="auth-confirm-password"
                      autoComplete="new-password"
                      name="confirmation"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={12}
                      maxLength={128}
                      placeholder="Re-enter your password"
                    />
                  </div>
                  <label className="auth-terms-check" htmlFor="auth-agree-terms">
                    <input
                      id="auth-agree-terms"
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(event) => {
                        setAgreedTerms(event.target.checked);
                        if (event.target.checked) setTermsError("");
                      }}
                      aria-describedby={termsError ? "auth-terms-error" : undefined}
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/legal/terms" target="_blank" rel="noopener noreferrer">Terms of Service</Link>{" "}
                      and{" "}
                      <Link href="/legal/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
                    </span>
                  </label>
                  {termsError && <p id="auth-terms-error" className="editor-helper-note" role="alert" style={{ color: "var(--status-err)", margin: 0 }}>{termsError}</p>}
                </>
              )}

              {registrationRequestReceived && (
                <div className="notice" role="status">
                  If this address is eligible and email delivery succeeds, follow the verification link sent to it. If no message arrives, try <Link href="/verify-email">resending verification</Link> or contact support.
                </div>
              )}
              {error && <div className="notice notice-error" role="alert">{error}</div>}
              <button className="button button-dark auth-submit" type="submit" disabled={busy || (createAccount && !agreedTerms)}>
                {busy ? "One moment…" : createAccount ? "Create your account" : "Sign in"} <span>↗</span>
              </button>
            </form>
            {!createAccount && (
              <p className="auth-toggle">
                <Link href="/forgot-password">Forgot your password?</Link> · <Link href="/verify-email">Resend verification email</Link>
              </p>
            )}
            <p className="auth-toggle">
              {createAccount ? "Already have an account?" : "New to THANATOS?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setCreateAccount(!createAccount);
                  setError("");
                  setTermsError("");
                }}
              >
                {createAccount ? "Sign in" : "Create an account"}
              </button>
            </p>
            <p className="auth-terms">
              Protect sensitive sources and upload only materials you are authorized to store. Review <Link href="/docs/account">Account &amp; security</Link> for encryption boundaries.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
