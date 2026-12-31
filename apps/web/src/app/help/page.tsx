"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type HelpGuide = {
  category: string;
  title: string;
  summary: string;
  steps: string[];
  expected: string;
  href: string;
};

const guides: HelpGuide[] = [
  {
    category: "Account and login",
    title: "I cannot sign in",
    summary: "Check account verification, credentials and password recovery.",
    steps: ["Open Sign in and check that the email address is the one used for the account.", "If you registered with a password, use Forgot password to request a reset link.", "If you registered with an identity provider, use the same provider to sign in."],
    expected: "A verified account opens the authenticated Studio. If the page reports a service error, retry later and include the visible error in a support request.",
    href: "/documentation/accounts"
  },
  {
    category: "Account and login",
    title: "How do I verify my email?",
    summary: "Complete the one-time verification link sent during registration.",
    steps: ["Open the verification message sent to your account address.", "Follow its verification link before it expires.", "Return to Sign in and try again."],
    expected: "The API confirms verification and permits password sign-in. If email delivery is unavailable, use the support form after signing in through an available provider.",
    href: "/documentation/accounts"
  },
  {
    category: "Account and login",
    title: "GitHub says my email is already in use",
    summary: "Linking a provider requires an authenticated session; matching email addresses do not merge accounts.",
    steps: ["Sign in to the existing account with its current sign-in method.", "Open Settings → Linked accounts.", "Choose Connect GitHub and complete the provider authorization."],
    expected: "GitHub is attached to the account you are signed in to. If that GitHub identity is already linked to another account, disconnect it from that account first; no accounts or content are automatically merged.",
    href: "/documentation/accounts"
  },
  {
    category: "Profile",
    title: "Update my author profile",
    summary: "Change the public byline and profile fields supported by account settings.",
    steps: ["Sign in and open Settings.", "Edit your name, biography, location, website or profile visibility.", "Save the form and wait for the success confirmation."],
    expected: "The account settings API confirms the saved profile. Public profile pages show only the fields permitted by your visibility settings.",
    href: "/documentation/profiles"
  },
  {
    category: "Workspace",
    title: "Where are my drafts?",
    summary: "Find account-owned documents and filter by their current lifecycle state.",
    steps: ["Sign in and open Studio.", "Choose Articles or the document-type collection in the Studio navigation.", "Use Search and Status to narrow the collection; select Archived to include archived work.", "Open a title to edit it."],
    expected: "The collection is loaded from your authenticated account. Drafts are private and do not appear in public discovery.",
    href: "/documentation/documents"
  },
  {
    category: "Writing and editing",
    title: "Create a white paper",
    summary: "Start a typed white-paper draft and save it in your private collection.",
    steps: ["Sign in and open Studio → White papers.", "Choose Create White Paper; the shared editor starts with the White Paper type selected.", "Enter a title and develop the document using the editor's available formatting.", "Save the draft, then reopen it from the White Papers collection to confirm it persisted."],
    expected: "The draft appears in your White Papers collection with its current status. Publishing is a separate workflow and requires the applicable publication permissions.",
    href: "/documentation/white-papers"
  },
  {
    category: "Writing and editing",
    title: "Save and preview a document",
    summary: "Confirm the API has saved the work before leaving the editor.",
    steps: ["Open a document from its Studio collection.", "Make the change and use the editor's save action.", "Wait for the success state; if the API reports an error, keep the editor open and retry.", "Use Preview to inspect the rendered content before publishing."],
    expected: "A successful save is confirmed by the server. Preview does not publish a draft or change its visibility.",
    href: "/documentation/editor"
  },
  {
    category: "Research",
    title: "Choose a research document type",
    summary: "Use a collection that matches the purpose and maturity of the work.",
    steps: ["Open the matching Studio collection: Research Papers, Research Notes, Working Papers, Technical Reports, Policy Briefs, Case Studies, Datasets or Literature Reviews.", "Create the draft from that collection so its content type is recorded.", "Use the collection status and search controls to find it later."],
    expected: "Each collection filters the authenticated user's documents by content type. A type label is not evidence of peer review, institutional affiliation or publication.",
    href: "/documentation/research"
  },
  {
    category: "Publishing",
    title: "Why is my work not public?",
    summary: "Public discovery shows published, public work—not private drafts or submissions.",
    steps: ["Open the work from Studio and review its status.", "If it is a draft, save it and submit it to a publication where you have access.", "If it is under review, wait for an authorized editor's decision.", "Only an approved item can be published by an authorized publication owner or editor."],
    expected: "After the API confirms publication and the visibility is public, the item can appear in its public collection. Indexing is not immediate or guaranteed.",
    href: "/documentation/publishing"
  },
  {
    category: "Publications",
    title: "Edit an existing publication",
    summary: "Publication changes depend on your publication role.",
    steps: ["Open the publication from the Studio or publication directory.", "Use the available edit action if your account is an owner.", "For editorial decisions, an editor can review submissions; contributors cannot publish approved work unless their role allows it."],
    expected: "The API enforces publication membership and role checks. If an action is unavailable, ask a publication owner to confirm your role.",
    href: "/documentation/publications"
  },
  {
    category: "Authors and following",
    title: "Follow an author",
    summary: "Use author profiles and the Following view for public work.",
    steps: ["Open the author's public profile.", "Choose Follow while signed in.", "Open Following to see the authors and publications you follow."],
    expected: "Following changes apply to your account; they do not grant access to private drafts or investigations.",
    href: "/documentation/profiles"
  },
  {
    category: "Messages",
    title: "Start a private message",
    summary: "Start from Messages or open a conversation directly from an author's profile.",
    steps: ["Sign in and open the author's public profile, then choose Message; or open Messages and enter the recipient's username.", "Confirm the recipient and start the conversation.", "Send a message and reopen the conversation to see its persisted history."],
    expected: "Conversation access is restricted to participants. The current implementation does not promise real-time delivery, attachments or end-to-end encryption.",
    href: "/documentation/messaging"
  },
  {
    category: "Notifications",
    title: "Manage notification preferences",
    summary: "Review the in-app and email preference controls in Settings.",
    steps: ["Sign in and open Settings → Notifications.", "Review the available preference toggles.", "Save changes and wait for confirmation."],
    expected: "Preferences are saved to your account. Delivery of a specific email depends on the provider and background worker being configured.",
    href: "/documentation/notifications"
  },
  {
    category: "Privacy",
    title: "Understand private and public work",
    summary: "A draft or investigation is separate from a public publication.",
    steps: ["Use Studio for private drafts and research.", "Share an investigation only with its members.", "Select public references deliberately when preparing an article.", "Check publication status and visibility before sharing a public URL."],
    expected: "Private work is not included in public collections by default. The platform does not promise anonymity or end-to-end encryption.",
    href: "/documentation/privacy"
  },
  {
    category: "Security",
    title: "Report a security concern",
    summary: "Avoid placing credentials or private source material in a public report.",
    steps: ["Do not test accounts or systems you do not own or have permission to assess.", "Record the affected route, a minimal reproduction and the time observed.", "Open a Security support request without attaching secrets or personal data.", "Use only a security contact channel that the operator confirms is monitored."],
    expected: "A support ticket is stored in your account. Email delivery and an operator response require the deployment to have its support recipient, support staff and mail provider configured.",
    href: "/legal/security"
  },
  {
    category: "Technical troubleshooting",
    title: "A page or save action failed",
    summary: "Separate a page issue from an API or connectivity issue.",
    steps: ["Reload once and check whether the issue repeats.", "For a failed save, keep the editor open and copy the visible error text.", "Note the route and approximate time; do not include passwords, cookies or source identities.", "Search the troubleshooting guide or open a support request."],
    expected: "A clear error remains visible instead of being reported as a successful save. An operator can use the request ID if the API returned one.",
    href: "/documentation/troubleshooting"
  },
  {
    category: "Support tickets",
    title: "Open and track a support request",
    summary: "Keep the original question and replies together under a reference number.",
    steps: ["Sign in and choose Contact Support → Open a support request.", "Choose a category, add a concise subject and describe the issue.", "Submit and save the TH- reference shown in the ticket.", "Return to Support requests to read replies, respond or review status."],
    expected: "The ticket and replies are saved to your account. Email updates are shown as pending, sent, blocked or failed; only Sent means the mailer accepted delivery.",
    href: "/documentation/contact-support"
  }
];

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const filteredGuides = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? guides.filter((guide) =>
      [guide.category, guide.title, guide.summary, ...guide.steps, guide.expected].join(" ").toLowerCase().includes(needle)
    ) : guides;
  }, [query]);
  const categories = useMemo(() => [...new Set(filteredGuides.map(({ category }) => category))], [filteredGuides]);

  return (
    <main className="public-page">
      <header className="help-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> HELP CENTRE</span><h1>Practical help for the work <em>you are doing.</em></h1><p>Step-by-step answers for accounts, research, writing and publication. For system details, see the separate Documentation Centre.</p></div>
        <form className="help-search" role="search" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="help-search">Search help articles</label>
          <input id="help-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “white paper”, “sign in” or “missing article”" />
        </form>
      </header>
      <section className="help-layout">
        <aside>
          <h2>Browse by area</h2>
          <nav aria-label="Help categories">{categories.map((category) => <a href={`#${category.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`} key={category}>{category}<span aria-hidden="true">↗</span></a>)}</nav>
          <div className="help-escalation"><b>Still need a hand?</b><p>Open a private ticket to track your question and any reply.</p><Link href="/support/new">Contact Support ↗</Link></div>
        </aside>
        <div className="help-content">
          <span className="eyebrow"><span className="eyebrow-line" /> GUIDES AND FREQUENT QUESTIONS</span>
          {filteredGuides.length === 0
            ? <div className="empty-state"><h2>No matching guidance</h2><p>Try a broader term or open a support request with the issue details.</p><Link href="/support/new">Open a support request ↗</Link></div>
            : categories.map((category) => <section className="help-category" id={category.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")} key={category}>
              <h2>{category}</h2>
              <div className="help-article-list">{filteredGuides.filter((guide) => guide.category === category).map((guide) =>
                <details className="help-article" key={guide.title}>
                  <summary><span><b>{guide.title}</b><small>{guide.summary}</small></span><i aria-hidden="true">＋</i></summary>
                  <div className="help-article-body">
                    <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                    <p><b>What to expect:</b> {guide.expected}</p>
                    <Link href={guide.href}>Related guide ↗</Link>
                  </div>
                </details>
              )}</div>
            </section>)}
          <section className="help-contact-panel">
            <div><span className="eyebrow"><span className="eyebrow-line" /> NEXT STEP</span><h2>Need help with a specific issue?</h2><p>Open a ticket to keep the request, reference number and replies together. Never include passwords, recovery codes or confidential source identities.</p></div>
            <Link className="button button-dark" href="/support/new">Open a support request <span aria-hidden="true">↗</span></Link>
          </section>
          <p className="help-docs-link">For technical route, permission and environment details, visit <Link href="/documentation">Documentation Centre</Link>.</p>
        </div>
      </section>
    </main>
  );
}
