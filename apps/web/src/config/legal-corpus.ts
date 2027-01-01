import type { LegalDocument } from "@/components/docs/legal-document-shell";

const DRAFT_STATUS = "Status: Draft — pending operator confirmation";
const DRAFT_NOTE = "This document is a working draft prepared for review. Legal entity details, governing jurisdiction, contact addresses, and effective dates have not been confirmed by the operator and have no contractual effect until formally adopted.";
const UPDATED = "2027-01-01";

const DEFAULT_RELATED = [
  { label: "Terms of Service", href: "/legal/terms" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Content Policy", href: "/legal/content-policy" },
  { label: "Research Integrity", href: "/legal/research-integrity" },
  { label: "Security Disclosure", href: "/legal/security" },
  { label: "Trust Centre", href: "/trust" }
];

function makeDoc(
  slug: string,
  title: string,
  category: string,
  summary: string,
  sections: LegalDocument["sections"]
): LegalDocument {
  return {
    slug,
    title,
    category,
    summary,
    version: "0.2-draft",
    lastUpdated: UPDATED,
    status: DRAFT_STATUS,
    operatorNote: DRAFT_NOTE,
    sections,
    related: DEFAULT_RELATED.filter((item) => item.href !== `/legal/${slug}`)
  };
}

export const legalCorpus: Record<string, LegalDocument> = {
  terms: makeDoc(
    "terms",
    "Terms of Service",
    "LEGAL / AGREEMENT",
    "Draft terms governing access to and use of the THANATOS research, editorial, and publishing platform.",
    [
      {
        heading: "Scope and Acceptance",
        paragraphs: [
          "These draft Terms of Service describe the intended baseline rules between an operator of THANATOS and anyone who browses public records, creates an account, operates a private research workspace, publishes documents, or administers a publication.",
          "Operator identity, registered address, governing law, and formal effective date remain pending operator confirmation. Nothing in this draft creates a binding contract until formally published and accepted."
        ]
      },
      {
        heading: "Accounts and Security Responsibilities",
        paragraphs: [
          "Account holders are expected to maintain accurate contact information, protect authentication credentials, and notify support promptly if unauthorized access is suspected.",
          "THANATOS provides session management, revocation, linked OAuth provider controls, and sign-out-everywhere capabilities inside Account Settings."
        ],
        bullets: [
          "Do not share session cookies or account credentials with unauthorized parties.",
          "Use explicit provider linking when connecting Google, GitHub, or configured OIDC accounts.",
          "Review active sessions periodically and revoke unfamiliar devices."
        ]
      },
      {
        heading: "Publications, Authorship, and Content",
        paragraphs: [
          "A document retains its own authorship, content type, and citation record while belonging to at most one publication context. Independent publications establish their own editorial standards and remain responsible for reviewing, verifying, and correcting material they publish.",
          "Platform hosting does not imply that THANATOS has fact-checked, peer-reviewed, or endorsed every published work."
        ]
      },
      {
        heading: "Acceptable Use and Enforcement",
        paragraphs: [
          "Users must not abuse platform infrastructure, attempt unauthorized access to private research workspaces or encrypted messages, bypass rate limits, or upload malicious files.",
          "Detailed moderation procedures, appeal timelines, and notice-and-takedown contacts must be confirmed by the operator before enforcement."
        ]
      }
    ]
  ),

  privacy: makeDoc(
    "privacy",
    "Privacy Policy",
    "LEGAL / DATA PROTECTION",
    "How THANATOS handles account records, private research workspaces, direct messages, notifications, and reader telemetry.",
    [
      {
        heading: "Data Collected by the Application",
        paragraphs: [
          "To operate accounts and publishing workflows, the platform stores account profile fields, authentication records (password hashes or linked OAuth subject identifiers), session records, private investigations, sources, notes, drafts, published documents, follow relationships, notifications, and direct messages.",
          "Sensitive fields including investigation titles, notes, article bodies, source metadata, and direct message bodies are encrypted at rest by the API layer using configured server encryption keys.",
          "Private research notes and direct messages also offer optional device-side AES-256-GCM encryption via Web Crypto (`lib/e2e.ts`). When enabled, the client encrypts content before sending and the server stores only ciphertext, nonce, and algorithm—never plaintext. Because cross-device recipient key exchange is not currently deployed, device-encrypted records can only be decrypted on browsers holding the matching private-key backup exported from Account Settings."
        ]
      },
      {
        heading: "Public vs. Private Separation",
        paragraphs: [
          "Private investigations, sources, research notes, timelines, and unsubmitted drafts are isolated from public endpoints and search results. Submitting a manuscript shares only the manuscript with authorized editors of the selected publication.",
          "Published documents marked PUBLIC are accessible to readers and included in Discover, Search, sitemaps, and RSS feeds. Local browser features such as theme preference and reading history remain in browser storage unless explicitly synced."
        ]
      },
      {
        heading: "Data Export and Account Deletion",
        paragraphs: [
          "Signed-in users can request an account data export and initiate an account deletion request with a cancellation grace period from Account Settings.",
          "Retention durations for backups, security logs, and archived public records must be finalized by the operator before production launch."
        ]
      },
      {
        heading: "Controller Identity and Rights Requests",
        paragraphs: [
          "The legal data controller name, Data Protection Officer contact, and jurisdiction-specific supervisory authority information are pending operator confirmation. Until adopted, use the Support centre inside the application for operational inquiries."
        ]
      }
    ]
  ),

  cookies: makeDoc(
    "cookies",
    "Cookie & Local Storage Notice",
    "LEGAL / STORAGE",
    "Draft disclosure of essential authentication cookies and client-side browser storage used by THANATOS.",
    [
      {
        heading: "Essential Session Cookie",
        paragraphs: [
          "THANATOS relies on an HTTP-only session cookie (`fieldnotes_session`) to maintain signed-in authentication across requests. Without this cookie, private workspaces, messaging, notifications, and publishing controls cannot function."
        ]
      },
      {
        heading: "Browser Local & Session Storage",
        paragraphs: [
          "The web client uses browser storage exclusively for product state that improves usability without third-party advertising trackers:"
        ],
        bullets: [
          "`thanatos-theme`: remembers light or dark appearance preference.",
          "`thanatos:feed-layout` and `thanatos:discover-layout`: remembers card vs. compact list layout.",
          "`thanatos:feed-scroll:*`: restores scroll position when returning from an article.",
          "`thanatos:draft-backup:*`: holds emergency local draft recovery snapshots after a failed network save.",
          "`thanatos:reading-history`: stores recent reading history locally on the device.",
          "`thanatos:palette-recents`: stores recent command palette destinations locally."
        ]
      },
      {
        heading: "Third-Party Cookies and Analytics",
        paragraphs: [
          "If an operator later enables external analytics, consent banners, or embedded media providers, this notice must be updated with exact vendor names, purposes, and opt-out mechanisms prior to deployment."
        ]
      }
    ]
  ),

  "content-policy": makeDoc(
    "content-policy",
    "Content Policy",
    "LEGAL / MODERATION",
    "Draft standards for lawful, attributable, and non-abusive content published or discussed on THANATOS.",
    [
      {
        heading: "Core Expectations",
        paragraphs: [
          "Published reporting, research documents, and reader comments should advance informed inquiry without unlawful harassment, fabricated provenance, impersonation, or malicious distribution of private personal data."
        ]
      },
      {
        heading: "Prohibited Material",
        paragraphs: [
          "Draft baseline prohibitions pending operator legal review include unlawful content under applicable law, credible threats of violence, malware or exploit delivery, coordinated fraud, and non-consensual intimate or deeply sensitive private material."
        ]
      },
      {
        heading: "Corrections Over Silent Deletion",
        paragraphs: [
          "When public reporting contains factual errors, THANATOS encourages transparent, timestamped corrections attached directly to the article rather than silent overwrites. Previous saved versions remain tracked in revision history for accountability."
        ]
      }
    ]
  ),

  copyright: makeDoc(
    "copyright",
    "Copyright & Attribution Policy",
    "LEGAL / INTELLECTUAL PROPERTY",
    "Draft policy on copyright ownership, scholarly attribution, licensing, and infringement notices.",
    [
      {
        heading: "Author and Publication Rights",
        paragraphs: [
          "Contributors retain rights in their original work except as granted under any separate agreement between an author and a publication, or the licenses required to host and display published work on THANATOS."
        ]
      },
      {
        heading: "Citations and Bibliographic Attribution",
        paragraphs: [
          "Authors should properly credit quoted passages, datasets, figures, and bibliographic sources. The reader view supports structured BibTeX, RIS, and APA citation generation so downstream scholarship can attribute work accurately."
        ]
      },
      {
        heading: "Infringement Notices",
        paragraphs: [
          "Designated copyright agent contact details (including DMCA agent registration if applicable in the operator's jurisdiction) are pending operator confirmation. Do not rely on placeholder addresses."
        ]
      }
    ]
  ),

  accessibility: makeDoc(
    "accessibility",
    "Accessibility Statement",
    "LEGAL / INCLUSION",
    "Draft commitment and current technical implementation notes for keyboard, screen-reader, and visual accessibility.",
    [
      {
        heading: "Design & Implementation Practices",
        paragraphs: [
          "THANATOS is engineered with semantic landmarks, a skip-to-main-content link, visible focus rings, keyboard-navigable menus and command palette (`Cmd/Ctrl+K`, arrow keys, `Escape`), ARIA labels and live regions for async states, high-contrast light and dark themes, and `prefers-reduced-motion` support."
        ]
      },
      {
        heading: "Known Limitations & Ongoing Audits",
        paragraphs: [
          "Third-party rich-text editing plugins and user-uploaded images rely on author-provided alt text and headings. Formal WCAG conformance certification has not yet been conducted and should not be claimed until an independent audit is completed."
        ]
      }
    ]
  ),

  "research-integrity": makeDoc(
    "research-integrity",
    "Research Integrity Policy",
    "GOVERNANCE / SCHOLARSHIP",
    "Draft principles covering methodology disclosure, data provenance, conflict statements, and scholarly corrections.",
    [
      {
        heading: "Transparency of Methods and Evidence",
        paragraphs: [
          "Research papers, white papers, technical reports, working papers, and datasets should clearly state research questions, methodology, scope, known limitations, and bibliographic references. Uncertainties should remain visible rather than smoothed over."
        ]
      },
      {
        heading: "Structured Research Types",
        paragraphs: [
          "The writing studio provides dedicated metadata schemas for research papers, research notes, white papers, technical reports, policy briefs, case studies, datasets, literature reviews, and review articles so structured provenance stays attached to the record."
        ]
      },
      {
        heading: "Corrections, Updates, and Retractions",
        paragraphs: [
          "Material errors should be addressed via formal correction categories (`TYPOGRAPHICAL`, `FACTUAL`, `CLARIFICATION`, `UPDATED_INFORMATION`, `RETRACTION`) that remain prominently displayed on the public document."
        ]
      }
    ]
  ),

  "data-retention": makeDoc(
    "data-retention",
    "Data Retention Schedule",
    "LEGAL / LIFECYCLE",
    "Draft operational framework describing how long different classes of platform records are retained.",
    [
      {
        heading: "Account & Lifecycle Records",
        paragraphs: [
          "Active account records persist while the account remains open. When an account deletion request is initiated, the account enters a grace period allowing cancellation before permanent removal tasks run in the worker service."
        ]
      },
      {
        heading: "Pending Operator Retention Values",
        paragraphs: [
          "Exact numeric retention periods for database backups, email delivery logs, security audit events, support tickets, and anonymized attribution placeholders remain pending operator confirmation and infrastructure configuration."
        ]
      }
    ]
  ),

  security: makeDoc(
    "security",
    "Security & Vulnerability Disclosure",
    "TRUST / SECURITY",
    "Draft security overview and responsible disclosure guidance for THANATOS infrastructure.",
    [
      {
        heading: "Implemented Application Safeguards",
        paragraphs: [
          "The API enforces Helmet security headers, strict origin checks, rate limiting on auth and messaging routes, input validation with Zod, XSS sanitization on rich HTML bodies, file signature verification, and encryption at rest for sensitive database fields.",
          "In addition, private research notes and direct messages support optional client-side AES-256-GCM encryption (`lib/e2e.ts`) storing only ciphertext, nonce, and algorithm on the server. Note that keys are stored in browser IndexedDB without automatic cross-device key exchange; users must export an encrypted passphrase-protected recovery backup in Account Settings to decrypt device-encrypted entries on another device."
        ]
      },
      {
        heading: "Reporting a Vulnerability",
        paragraphs: [
          "A dedicated PGP key, security contact email, and bug bounty policy are pending operator confirmation. Do not test against accounts or data you do not own, and avoid accessing private workspaces without explicit authorization."
        ]
      }
    ]
  ),

  "community-guidelines": makeDoc(
    "community-guidelines",
    "Community Guidelines",
    "GOVERNANCE / CONDUCT",
    "Draft expectations for constructive scholarly and editorial discussion in comments, messages, and reviews.",
    [
      {
        heading: "Engage With the Work",
        paragraphs: [
          "Critique methods, evidence, arguments, and sources directly. Avoid personal attacks, doxxing, or bad-faith flooding of comment threads and private inboxes."
        ]
      },
      {
        heading: "Direct Messaging Boundaries",
        paragraphs: [
          "Direct messages are intended for legitimate editorial inquiries, collaboration, and reader correspondence. Unsolicited spam or abusive messages may result in account restrictions once operator moderation policies are adopted."
        ]
      }
    ]
  ),

  "ai-policy": makeDoc(
    "ai-policy",
    "AI Editorial & Assistance Policy",
    "GOVERNANCE / AI",
    "Draft policy on human responsibility, verification, and disclosure when AI tools assist research or writing.",
    [
      {
        heading: "Human Verification Required",
        paragraphs: [
          "Authors remain solely accountable for every claim, quotation, citation, figure, and statistic published under their name. Automated tools must not replace primary source verification or fabricate references."
        ]
      },
      {
        heading: "Disclosure Expectations",
        paragraphs: [
          "Publications should establish clear disclosure rules indicating when automated drafting, translation, summarization, or synthesis tools were materially used in preparing a document."
        ]
      }
    ]
  ),

  "acceptable-use": makeDoc(
    "acceptable-use",
    "Acceptable Use Policy",
    "LEGAL / INFRASTRUCTURE",
    "Draft rules protecting platform reliability, fair resource usage, and multi-tenant isolation.",
    [
      {
        heading: "Infrastructure Integrity",
        paragraphs: [
          "Users must not circumvent authentication or authorization checks, scrape private endpoints, flood APIs beyond rate limits, or attempt to interfere with worker queues or storage services."
        ]
      }
    ]
  ),

  "third-party-services": makeDoc(
    "third-party-services",
    "Third-Party Services & Subprocessors",
    "LEGAL / INFRASTRUCTURE",
    "Draft inventory template for hosting, database, storage, email, and identity providers configured by the operator.",
    [
      {
        heading: "Operator-Configured Dependencies",
        paragraphs: [
          "Depending on deployment configuration, THANATOS integrates with external PostgreSQL, Redis, S3-compatible or Azure Blob storage, SMTP email delivery, and optional Google, GitHub, or IEEE OIDC authentication providers. Exact vendor identities and regions are pending operator confirmation."
        ]
      }
    ]
  ),

  disputes: makeDoc(
    "disputes",
    "Disputes & Corrections Process",
    "GOVERNANCE / RESOLUTION",
    "Draft pathway for resolving factual disputes, editorial complaints, and moderation appeals.",
    [
      {
        heading: "Editorial Concerns First",
        paragraphs: [
          "Readers disputing factual claims should contact the responsible author or publication editors directly where contact paths are provided, requesting a review and public correction if warranted."
        ]
      },
      {
        heading: "Escalation & Governing Law",
        paragraphs: [
          "Formal escalation timelines, legal venue, and arbitration or court jurisdiction clauses remain pending operator confirmation."
        ]
      }
    ]
  ),

  "author-terms": makeDoc(
    "author-terms",
    "Author Terms",
    "LEGAL / CONTRIBUTORS",
    "Draft addendum describing author rights, draft privacy, submission handoff, and correction responsibilities.",
    [
      {
        heading: "Independence and Attribution",
        paragraphs: [
          "Drafts remain private to the author until explicitly submitted or published. Once submitted to a publication, editors can review and annotate the manuscript without receiving access to linked private investigations or unselected sources."
        ]
      }
    ]
  ),

  "publication-terms": makeDoc(
    "publication-terms",
    "Publication Terms",
    "LEGAL / PUBLISHERS",
    "Draft responsibilities for publication owners and editors operating mastheads on THANATOS.",
    [
      {
        heading: "Editorial Responsibility",
        paragraphs: [
          "Publication owners manage contributor roles (`OWNER`, `EDITOR`, `CONTRIBUTOR`, `READER`), editorial policy statements, submission queues, and corrections. Publications are responsible for complying with applicable law and maintaining honest editorial policies."
        ]
      }
    ]
  ),

  transparency: makeDoc(
    "transparency",
    "Transparency & Governance Report",
    "GOVERNANCE / TRANSPARENCY",
    "Honest record of implemented platform safeguards, encryption boundaries, moderation posture, and pending operator confirmations.",
    [
      {
        heading: "What Is Actually Implemented",
        paragraphs: [
          "This report records verifiable technical properties of the current THANATOS application without claiming unverified audits, certifications, or formal legal adoption."
        ],
        bullets: [
          "Strict API-enforced isolation between private investigations, unsubmitted drafts, and public endpoints.",
          "Server-side AES-256-GCM encryption at rest for investigation fields, sources, notes, article bodies, and direct message bodies.",
          "Optional client-side AES-256-GCM encryption for private research notes and direct messages using browser IndexedDB keys (`lib/e2e.ts`) with passphrase-wrapped backup export/import.",
          "Visible versioned correction notices attached directly above published documents.",
          "Transparent multi-signal discovery tabs with no third-party advertising trackers or fabricated social metrics."
        ]
      },
      {
        heading: "Encryption & Key-Management Limitations",
        paragraphs: [
          "Device-side encryption currently operates with a per-browser AES-256-GCM key rather than automatic multi-user Diffie-Hellman key exchange. Anyone sharing an encrypted direct message or private note must hold the same recovery key backup to decrypt it; otherwise, the UI honestly displays a decryption-unavailable notice instead of crashing or fabricating encryption."
        ]
      },
      {
        heading: "Items Pending Operator Confirmation",
        paragraphs: [
          "Legal entity name, mailing address, governing law, designated copyright/DMCA agent, security PGP key, formal retention durations, and third-party subprocessor list remain pending operator confirmation."
        ]
      }
    ]
  )
};

export const legalCorpusList: LegalDocument[] = Object.values(legalCorpus);
