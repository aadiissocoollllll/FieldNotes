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
    "Comprehensive draft Terms of Service governing access to, accounts on, private workspaces within, and publication through the THANATOS platform.",
    [
      {
        heading: "1. Introduction and Acceptance",
        paragraphs: [
          "These Terms of Service (the \"Terms\") establish the draft framework governing access to and use of the THANATOS software platform, including its web application, application programming interface, private research workspaces, editorial review queues, messaging tools, and public discovery surfaces.",
          "By creating an account, signing in, checking the acknowledgement box on the authentication screen, accessing a private workspace, or publishing material through the Platform, you indicate your intention to be bound by the version of these Terms formally adopted by the Operator. Until the Operator confirms identity, jurisdiction, and effective date, this document carries the status: Draft — pending operator confirmation.",
          "If you do not agree to these Terms, or if you lack the authority to accept them on behalf of an organization or publication you administer, you must refrain from registering an account or using protected features of the Platform."
        ]
      },
      {
        heading: "2. Definitions",
        paragraphs: [
          "For clarity throughout these Terms, the following capitalised terms carry the meanings stated below:",
          "\"THANATOS\" or \"Platform\" means the research, editorial, and publishing software system operated under the THANATOS name, including all web interfaces, API endpoints, background workers, and associated documentation. \"Services\" means every feature made available through the Platform, whether public or account-gated.",
          "\"Operator\" means the legal entity or responsible individual deploying and administering a given instance of THANATOS (Status: Draft — pending operator confirmation). \"User\" means any visitor, reader, registered account holder, contributor, editor, or publication owner interacting with the Services.",
          "\"Content\" means any text, structured metadata, source record, note, timeline entry, bibliographic record, comment, direct message, image, dataset description, or uploaded file submitted to or processed by the Platform. \"Document\" means an authored unit of work created within Studio under an editorial or research content type. \"Publication\" means an independent masthead or editorial home distinct from any single Document. \"Private Workspace\" means authenticated areas (including investigations, notes, sources, timelines, unsubmitted drafts, and private search) isolated from public endpoints. \"Public Record\" means Documents, Publications, author profiles, corrections, and references explicitly marked public and released through publishing actions."
        ]
      },
      {
        heading: "3. Service Operator",
        paragraphs: [
          "Status: Draft — pending operator confirmation. The registered legal name, corporate form, physical mailing address, company registration number, and official service-of-process contact of the Operator have not yet been verified or published.",
          "Nothing in this draft constitutes a representation that a specific corporation, nonprofit foundation, university, or publisher currently operates this instance of THANATOS. Verified operator identification will be inserted into this section prior to formal adoption and commercial or public release.",
          "Where an independent team self-hosts or deploys THANATOS under its own infrastructure controls, that deploying party acts as the Operator for its instance and remains responsible for publishing accurate legal disclosures, contact channels, and local compliance terms."
        ]
      },
      {
        heading: "4. Eligibility and Age Requirements",
        paragraphs: [
          "You may create an account or use interactive features of the Services only if you have the legal capacity to enter into a binding agreement under applicable law in your jurisdiction and meet the minimum digital consent age established by the Operator (Status: Draft — pending operator confirmation).",
          "Accounts may not be registered or used by anyone previously barred from the Services due to material breach of these Terms, applicable law, or platform security policies. If you register on behalf of a research group, publication, or institution, you represent that you are authorized to act for that organization.",
          "Publicly readable material in the Public Record may be browsed without an account, subject to applicable law, network limits, and any access controls configured by the Operator."
        ]
      },
      {
        heading: "5. Account Registration and Security",
        paragraphs: [
          "Certain Services—including Private Workspaces, drafting, editorial review, direct messaging, bookmarks, follows, and support tickets—require an authenticated account. Password-based registration requires a valid email address, a display name, a password of at least twelve characters, and completion of email verification via a single-use token.",
          "Where configured by the Operator, OAuth sign-in providers (such as Google, GitHub, or IEEE) may be used to authenticate. Matching email addresses never automatically merge accounts; linking an additional provider requires an active signed-in session and explicit confirmation in Account Settings.",
          "You are responsible for safeguarding your credentials, reviewing active browser sessions, revoking unfamiliar devices, and protecting any recovery passphrase exported for optional device-side encryption. Promptly report suspected unauthorized access through the Support centre; do not share passwords, session cookies, or private encryption backups."
        ]
      },
      {
        heading: "6. Acceptable Use and Prohibited Conduct",
        paragraphs: [
          "You agree to use THANATOS lawfully and in a manner that preserves the integrity, availability, and security of the Platform and the safety of other Users. You must comply with the draft Acceptable Use Policy and Community Guidelines alongside these Terms.",
          "Prohibited conduct includes: attempting to bypass authentication, session validation, or authorization checks on Private Workspaces or other Users' records; uploading malware, exploit payloads, or files intended to harm infrastructure; automated scraping or request flooding that violates rate limits; impersonating another person, publication, or institution; publishing fabricated provenance or deliberately falsified attribution; and using direct messages for spam, harassment, or unlawful threats.",
          "You must not disclose confidential personal data of others unlawfully, upload non-consensual sensitive material, or use the Services to facilitate fraud, violence, or violations of intellectual property or privacy law."
        ]
      },
      {
        heading: "7. User Content and Intellectual Property Ownership",
        paragraphs: [
          "As between you and the Operator, you retain ownership of all intellectual property rights in the original Content you create, upload, or store on THANATOS. Hosting a Document, Publication, dataset record, or Private Workspace item on the Platform does not transfer copyright or moral rights to the Operator.",
          "Any agreement regarding authorship credit, licensing, or revenue sharing between an individual contributor and an independent Publication is governed solely by the separate arrangement between those parties. THANATOS provides workflow tools and attribution metadata but does not arbitrate private publishing contracts.",
          "The software source code, visual design system, trademarks, and documentation authored by the Platform remain the property of their respective rightsholders and are not assigned to Users by virtue of using the Services."
        ]
      },
      {
        heading: "8. Platform Licence to Host, Display, and Distribute Content",
        paragraphs: [
          "To operate the Services technically, you grant the Operator a limited, non-exclusive, worldwide, royalty-free licence to host, store, back up, process, sanitize, encrypt at rest, index (where public), transmit, and display your Content strictly as necessary to provide and secure the Services you request.",
          "For Content kept inside a Private Workspace, this licence extends solely to authorized technical storage, backup, and delivery to you and the members you explicitly authorize. For Content published to the Public Record, this licence additionally allows display on public routes, inclusion in search results, RSS feeds, sitemaps, and citation exports.",
          "This operational licence ends when you remove Content from the Platform or delete your account, subject to reasonable backup retention cycles, immutable correction or retraction notices where legally required, and technical caches pending expiration (Status: Draft — pending operator confirmation)."
        ]
      },
      {
        heading: "9. Public vs. Private Content and Publication Decisions",
        paragraphs: [
          "THANATOS is architected to separate Private Workspaces from the Public Record. Investigations, sources, research notes, timelines, and unsubmitted drafts remain isolated behind server-side authorization checks and do not become public automatically.",
          "Submitting a Document to a Publication shares only the manuscript with authorized Owners and Editors of that Publication—it never exposes the underlying investigation, unselected sources, or private notes. Public references expose only the specific label, note, and URL you explicitly enter.",
          "Once you publish an independent Document—or an authorized editor publishes an approved submission—the Document becomes accessible under its public visibility setting (`PUBLIC`, `UNLISTED`, or `PRIVATE`). You remain responsible for verifying that confidential identities, restricted files, or embargoed facts are removed before publication."
        ]
      },
      {
        heading: "10. Research Integrity and Editorial Responsibilities",
        paragraphs: [
          "Choosing a structured document type (such as `RESEARCH_PAPER`, `WHITE_PAPER`, `TECHNICAL_REPORT`, `CASE_STUDY`, or `DATASET`) provides structured fields for abstract, methodology, findings, limitations, and bibliography. It is not a certification of peer review, empirical validity, or institutional endorsement.",
          "Authors remain solely responsible for verifying claims, citations, quotations, datasets, and any AI-assisted material before publication. Independent Publications establish and enforce their own editorial standards, verification processes, and conflict-of-interest disclosures.",
          "The Operator encourages adherence to the thirteen institutional standards published at `/standards/editorial`, while clearly distinguishing software workflows from editorial judgment."
        ]
      },
      {
        heading: "11. Third-Party Content and Sources",
        paragraphs: [
          "Documents, comments, bibliographies, and datasets published on THANATOS may reference external websites, third-party publications, archives, repositories, or datasets outside the Operator's control.",
          "The Operator does not independently verify, endorse, or assume liability for external resources or third-party Content submitted by Users. Accessing linked external sites is at your own discretion and subject to those sites' own terms and privacy practices.",
          "If you upload third-party material to a Private Workspace or attach it as a public reference, you represent that you hold the necessary permissions, exemptions, or fair-use basis to store and display that material."
        ]
      },
      {
        heading: "12. Corrections, Retractions, and Record Maintenance",
        paragraphs: [
          "THANATOS preserves revision snapshots (`ArticleVersion`) and supports formal, timestamped correction notices (`FACTUAL`, `CLARIFICATION`, `UPDATED_INFORMATION`, `TYPOGRAPHICAL`, and `RETRACTION`) attached directly to published Documents.",
          "Where a material factual error is identified after publication, authors and Publications are strongly expected to issue a transparent correction or retraction rather than silently rewriting history.",
          "Authorized Publication managers or authors may archive or unpublish Documents when warranted by safety, legal obligation, or editorial policy; however, the Operator does not guarantee indefinite archival persistence unless separately committed in writing (Status: Draft — pending operator confirmation)."
        ]
      },
      {
        heading: "13. Moderation and Enforcement",
        paragraphs: [
          "Status: Draft — pending operator confirmation. Formal moderation procedures, response timelines, escalation panels, and appeals processes will be finalized by the Operator prior to production launch.",
          "Subject to applicable law and adopted policies, the Operator may remove or restrict access to Public Record items, comments, or media that violate these Terms, infringe third-party rights, endanger safety, or compromise platform security.",
          "Enforcement measures are intended to remain proportionate—prioritizing notice, correction, or temporary restriction where safe—while reserving immediate removal for urgent security, legal, or safety threats."
        ]
      },
      {
        heading: "14. Suspension and Termination",
        paragraphs: [
          "You may discontinue use of the Services at any time and initiate an account deletion request inside Account Settings. Deletion requests enter a cancellation grace period before permanent removal jobs execute.",
          "The Operator may suspend or terminate access to an account, Publication, or API route where a material breach of these Terms occurs, where required by lawful order, or to mitigate imminent abuse or security risks.",
          "Provisions that by their nature should survive termination—including ownership, operational licences during deletion cycles, disclaimers, indemnity, and limitation of liability—remain in effect."
        ]
      },
      {
        heading: "15. Data Protection and Privacy Reference",
        paragraphs: [
          "Collection, storage, security, encryption boundaries, cookie usage, and data-subject rights are described in the draft Privacy Policy (`/legal/privacy`), Cookie & Local Storage Notice (`/legal/cookies`), and Data Retention Schedule (`/legal/data-retention`).",
          "By using the Services under an adopted version of these Terms, you acknowledge that personal information is processed in accordance with the Privacy Policy applicable to that deployment. Optional client-side AES-256-GCM encryption carries explicit key-backup responsibilities described in both the Privacy Policy and Account & Security documentation."
        ]
      },
      {
        heading: "16. Disclaimers and Limitation of Liability",
        paragraphs: [
          "Status: Draft — pending operator confirmation and jurisdictional legal review. To the fullest extent permitted by applicable law, the Services are provided \"as is\" and \"as available\" without warranties of uninterrupted uptime, error-free operation, absolute anonymity, or suitability for any particular purpose.",
          "The Platform does not guarantee that server-hosted encryption, backups, or third-party infrastructure will prevent every conceivable loss, outage, or unauthorized intrusion. Users remain responsible for maintaining independent backups of irreplaceable research files and encryption recovery keys.",
          "Subject to mandatory consumer protection and non-excludable statutory rights under applicable law, any monetary liability cap and exclusion of indirect, incidental, or consequential damages remain pending operator and legal confirmation for the governing jurisdiction."
        ]
      },
      {
        heading: "17. Indemnity",
        paragraphs: [
          "To the extent permitted by applicable law (Status: Draft — pending operator confirmation), you agree to defend, indemnify, and hold harmless the Operator and its authorized contributors from third-party claims, damages, reasonable legal fees, and liabilities arising from your breach of these Terms, your violation of applicable law, or Content you publish or upload without adequate rights or consent.",
          "The Operator will endeavour to provide prompt written notice of any claim subject to indemnification and cooperate reasonably in its defence, subject to mandatory procedural laws in the relevant jurisdiction."
        ]
      },
      {
        heading: "18. Governing Law and Dispute Resolution",
        paragraphs: [
          "Status: Draft — pending operator confirmation. The governing law, competent courts, venue, and any optional pre-litigation mediation or arbitration framework have not yet been selected or verified by the Operator.",
          "Prior to formal legal escalation, Users raising editorial or factual concerns are encouraged to contact the responsible Publication directly and to file an operational ticket through `/support/new` where appropriate.",
          "Nothing in this draft limits mandatory statutory protections or dispute rights available to consumers or individuals under the laws of their habitual residence where such laws cannot be waived."
        ]
      },
      {
        heading: "19. Changes to These Terms",
        paragraphs: [
          "The Operator may revise these Terms as platform features, legal obligations, security practices, or governance structures evolve. Each published revision will display an updated version label and effective date.",
          "For material changes affecting rights, licensing, or privacy boundaries, the Operator intends to provide advance notice through the Platform interface or verified account email before the revised Terms take effect (Status: Draft — pending operator confirmation).",
          "Continued use of the Services after the effective date of formally adopted revisions constitutes acceptance of the updated Terms."
        ]
      },
      {
        heading: "20. Contact and Notices",
        paragraphs: [
          "Status: Draft — pending operator confirmation. Official legal mailing addresses, designated copyright/DMCA agent details, Data Protection Officer contacts, and dedicated legal-notice email addresses will be published here once confirmed by the Operator.",
          "Do not rely on placeholder addresses or unverified third-party accounts. Until verified legal contact channels are published, authenticated Users may submit operational, technical, privacy, or accessibility inquiries through the private ticket workflow at `/support/new`.",
          "Never include account passwords, session cookies, verification tokens, or confidential source identities inside support tickets or public notices."
        ]
      },
      {
        heading: "21. Severability, Entire Agreement, Assignment, Waiver, and Force Majeure",
        paragraphs: [
          "If any provision of an adopted version of these Terms is held invalid, illegal, or unenforceable by a competent authority, that provision will be modified or severed to the minimum extent necessary so the remaining provisions continue in full force and effect.",
          "Together with the Privacy Policy and any referenced operational policies formally adopted by the Operator, these Terms constitute the entire agreement between you and the Operator regarding use of the Services, superseding prior informal discussions.",
          "You may not assign or transfer these Terms or your account without prior written consent from the Operator, while the Operator may assign rights in connection with an organizational transition subject to notice. A failure to enforce any provision does not constitute a waiver of that provision. Neither party is liable for delays or failures caused by events beyond its reasonable control, including natural disasters, systemic infrastructure outages, war, or lawful governmental directives."
        ]
      }
    ]
  ),

  privacy: makeDoc(
    "privacy",
    "Privacy Policy",
    "LEGAL / DATA PROTECTION",
    "Comprehensive draft Privacy Policy detailing categories of personal information, encryption boundaries, device-side E2E limitations, retention, and user rights.",
    [
      {
        heading: "1. Introduction and Scope",
        paragraphs: [
          "This Privacy Policy explains how personal information is collected, processed, protected, retained, and disclosed when you visit, register with, or use the THANATOS platform, including its web application, API, private workspaces, direct messaging, notifications, and support ticketing system.",
          "Status: Draft — pending operator confirmation. Legal controller details, formal regulatory registrations, retention durations, and verified privacy contact addresses have not yet been adopted by an Operator.",
          "This Policy applies alongside the Cookie & Local Storage Notice (`/legal/cookies`), Data Retention Schedule (`/legal/data-retention`), and Terms of Service (`/legal/terms`)."
        ]
      },
      {
        heading: "2. Data Controller / Operator Identity",
        paragraphs: [
          "Status: Draft — pending operator confirmation. The legal identity of the data controller, registered corporate address, Data Protection Officer (if required under applicable law), and relevant lead supervisory authority remain pending confirmation by the Operator deploying this instance.",
          "If an independent institution, newsroom, or individual self-hosts THANATOS, that deploying Operator acts as the data controller for personal information processed within its infrastructure and must publish its verified controller identity prior to collecting user data."
        ]
      },
      {
        heading: "3. Categories of Personal Information Collected",
        paragraphs: [
          "Depending on how you interact with THANATOS, the Platform processes the following categories of personal information: account identity and profile fields; authentication credentials and linked OAuth subject identifiers; session and security records; Private Workspace records (investigations, sources, notes, timelines, drafts, uploaded files, and bibliography entries); Public Record content and author attribution; social graph records (follows, bookmarks, likes, reposts, comments); direct messages and notifications; and support ticket submissions.",
          "The Platform does not run third-party advertising networks or sell personal information to data brokers."
        ]
      },
      {
        heading: "4. Information You Provide Directly",
        paragraphs: [
          "When you register an account, update Settings, or participate in workflows, you provide information directly: display name, email address, optional username, password (stored strictly as a cryptographic hash via bcrypt), biography, location, website URL, avatar image, privacy preferences, and editorial or research content.",
          "When you contact support through `/support/new`, you supply a category, subject, message body, and optional metadata linked to your account so a ticket reference (`TH-…`) can be tracked."
        ]
      },
      {
        heading: "5. Information Collected Automatically",
        paragraphs: [
          "To maintain security, session continuity, and operational stability, the API and web client process limited technical data automatically: HTTP-only authentication cookie (`fieldnotes_session`), active session timestamps (`createdAt`, `lastUsedAt`, `expiresAt`), request identifiers (`x-request-id`), IP addresses transiently inside rate-limiting controls, and browser local storage values used solely for UI preferences and offline draft recovery.",
          "Details of every essential cookie and browser storage key are disclosed transparently in `/legal/cookies`. Third-party behavioural analytics scripts are not installed by default."
        ]
      },
      {
        heading: "6. Information from Third Parties",
        paragraphs: [
          "If the Operator enables external OAuth identity providers (Google, GitHub, or IEEE OIDC) and you choose to authenticate or explicitly link an account through them, the Platform receives limited profile attributes authorized by the provider—typically a unique subject identifier, verified primary email address, display name, and avatar URL.",
          "THANATOS never automatically merges accounts simply because an OAuth provider returns an email matching an existing account. Linking always requires an active authenticated session and explicit user action."
        ]
      },
      {
        heading: "7. Purposes of Processing",
        paragraphs: [
          "Personal information is processed for strictly operational purposes: creating and authenticating accounts; securing sessions and preventing abuse through rate limiting; isolating and serving Private Workspaces; delivering editorial submission and review workflows; rendering the Public Record, search, RSS, and citation exports; operating reader feeds, follows, bookmarks, notifications, and direct messages; fulfilling account data exports and deletion requests; and responding to support tickets.",
          "Private investigation records, notes, sources, and unsubmitted drafts are never used to generate public reader recommendations."
        ]
      },
      {
        heading: "8. Legal Bases for Processing",
        paragraphs: [
          "Status: Draft — pending operator confirmation of applicable jurisdiction (e.g., GDPR, UK GDPR, CCPA/CPRA, or local equivalents). Where a jurisdiction requires explicit legal bases for processing, the Operator intends to rely on: performance of a contract (delivering requested account, workspace, messaging, and publishing Services); legitimate interests (protecting infrastructure security, preventing abuse, maintaining audit logs, and improving accessibility); consent (optional OAuth links, optional device-side encryption modes, and any optional analytics enabled in future); and compliance with legal obligations (lawful requests, safety notices, and tax or statutory recordkeeping)."
        ]
      },
      {
        heading: "9. Public Content and Privacy",
        paragraphs: [
          "Information you deliberately mark `PUBLIC`—including published Documents, attached public reference fields, author profiles set to `PUBLIC`, Publication mastheads, and public comments—is accessible to any visitor, search engine (unless disabled via `searchIndexing` settings), RSS reader, and downstream citation tool.",
          "Before publishing, carefully review public labels, public notes, images, and attached bibliographic metadata so confidential source identities, personal phone numbers, home addresses, or private URLs are not exposed inadvertently."
        ]
      },
      {
        heading: "10. Private Workspace and Encryption",
        paragraphs: [
          "Private investigations, sources, notes, timeline entries, article bodies, and direct message bodies are encrypted at rest by the API layer using configured server-side AES-256-GCM encryption keys. Access is strictly gated by server-side ownership and membership checks (`InvestigationMember`, `ConversationParticipant`, and author ownership).",
          "In addition, private research notes and direct messages offer optional client-side AES-256-GCM encryption using Web Crypto (`lib/e2e.ts`). When enabled, plaintext is encrypted in the browser before upload, and the server receives only ciphertext, nonce, and algorithm identifier.",
          "Honest limitation: optional device-side encryption currently relies on a per-browser key stored in IndexedDB without automated cross-device Diffie-Hellman key exchange. If you switch devices or share an encrypted direct message thread, decryption requires importing the matching passphrase-protected recovery backup exported from Account Settings. Server-side encryption protects stored database fields but does not guarantee immunity from a fully compromised server runtime or subpoena."
        ]
      },
      {
        heading: "11. Cookies and Browser Storage",
        paragraphs: [
          "THANATOS uses one essential HTTP-only authentication cookie (`fieldnotes_session`) required to keep signed-in sessions working securely across requests. Without it, Private Workspaces, messaging, notifications, and publishing controls cannot operate.",
          "Client-side `localStorage` and `sessionStorage` keys store theme preference (`thanatos-theme`), feed layout preferences, scroll restoration positions, command palette recents, local reading history, and emergency draft recovery backups (`thanatos:draft-backup:*`) after failed saves. Read the complete inventory at `/legal/cookies`."
        ]
      },
      {
        heading: "12. Data Sharing and Processors",
        paragraphs: [
          "Status: Draft — pending operator confirmation of actual production subprocessors. Depending on deployment configuration, THANATOS relies on hosting infrastructure, PostgreSQL database services, Redis rate-limit/cache services, S3-compatible or Azure Blob object storage, SMTP email delivery providers, and any Operator-enabled OAuth identity providers (Google, GitHub, IEEE).",
          "The Operator does not sell personal information. A verified subprocessor register naming exact vendors, processing roles, and hosting regions will be published in `/legal/third-party-services` prior to formal adoption."
        ]
      },
      {
        heading: "13. International Transfers and Safeguards",
        paragraphs: [
          "Status: Draft — pending operator confirmation of hosting regions and legal entity domicile. Where infrastructure providers or support operators process personal information outside your country of residence, appropriate transfer safeguards (such as Standard Contractual Clauses, adequacy decisions, or equivalent local mechanisms) will be documented and maintained by the Operator prior to production launch."
        ]
      },
      {
        heading: "14. Data Retention",
        paragraphs: [
          "Active account records, Private Workspaces, and Publications are retained while your account remains open so the Services function continuously. When an account deletion request is submitted, the account enters a grace period allowing cancellation before permanent removal tasks execute.",
          "Exact numeric retention periods for database backups, security audit events, Redis rate-limit keys, email delivery logs, and closed support tickets are documented as Pending operator confirmation in `/legal/data-retention`."
        ]
      },
      {
        heading: "15. Data Security Measures",
        paragraphs: [
          "Implemented technical safeguards include Helmet HTTP security headers, strict CORS/origin validation, Zod input validation, HTML sanitization against cross-site scripting on rich-text bodies, bcrypt password hashing, single-use hashed verification and reset tokens (30-minute expiry), HTTP-only session cookies with individual and global revocation, Redis-backed rate limiting on authentication and messaging routes, file signature verification on uploads, and encryption at rest for sensitive text fields.",
          "No online system can guarantee absolute invulnerability. Review `/legal/security` and `/docs/account` for honest limitations and vulnerability-reporting guidance."
        ]
      },
      {
        heading: "16. Your Rights",
        paragraphs: [
          "Depending on applicable data-protection law, you may hold rights to: access a copy of personal information held about you; correct inaccurate profile or account details; request deletion of your account and eligible data; export your records in a structured format; object to or restrict certain processing; withdraw consent where processing relies on consent; and lodge a complaint with a supervisory authority.",
          "THANATOS provides self-service controls inside Account Settings for profile edits, privacy visibility toggles, session revocation, OAuth provider unlinking, data export requests (`/auth/account/export`), and deletion requests (`/auth/account/deletion-request`)."
        ]
      },
      {
        heading: "17. Account Deletion and Data Removal",
        paragraphs: [
          "You may initiate account deletion from Account Settings. During the configured grace period, you may inspect deletion status or cancel the request. Once deletion proceeds, personal credentials, sessions, and private records are scheduled for removal by background worker tasks.",
          "Certain limited records may persist briefly inside rotating backups, or remain as anonymized attribution placeholders where required to preserve integrity of published records or comply with legal obligations (exact windows: Status: Draft — pending operator confirmation)."
        ]
      },
      {
        heading: "18. Children's Privacy",
        paragraphs: [
          "Status: Draft — pending operator confirmation of jurisdiction-specific minimum age thresholds. THANATOS is designed for research, editorial, and scholarly workflows and is not directed to young children.",
          "If an Operator becomes aware that personal information has been collected from a child without legally required parental or guardian authorization, the account and associated data will be restricted or removed in accordance with applicable law."
        ]
      },
      {
        heading: "19. Third-Party Links and Services",
        paragraphs: [
          "Published Documents, author profiles, bibliographic references, and external dataset links may direct you to websites and services operated independently of THANATOS. Those third-party destinations maintain their own privacy notices and tracking practices.",
          "The Operator is not responsible for the content, security, or privacy handling of external sites linked by Users."
        ]
      },
      {
        heading: "20. Changes to This Privacy Policy",
        paragraphs: [
          "This Privacy Policy may be updated to reflect new technical capabilities, encryption changes, newly verified subprocessors, or evolving legal requirements. Each version carries an explicit version label and update date.",
          "Material changes will be highlighted through the application interface or verified account notifications prior to taking effect where required by law (Status: Draft — pending operator confirmation)."
        ]
      },
      {
        heading: "21. Contact and Complaints",
        paragraphs: [
          "Status: Draft — pending operator confirmation. A verified privacy email address, Data Protection Officer contact, physical mailing address, and applicable supervisory authority listing will be inserted prior to formal adoption.",
          "Until verified privacy contacts are published, authenticated Users may raise privacy questions or data-rights inquiries through the private ticket workflow at `/support/new` under the Privacy category. Do not include passwords, session cookies, or confidential source identities in support tickets."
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
