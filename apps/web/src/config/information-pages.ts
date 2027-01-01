export type InformationPage = {
  eyebrow: string;
  title: string;
  lede: string;
  sections: {
    title: string;
    body: string;
    paragraphs?: string[];
    code?: string;
    codeLanguage?: "bash" | "json";
  }[];
  status?: "coming-soon" | "draft";
};

const makePage = (
  eyebrow: string,
  title: string,
  lede: string,
  sections: InformationPage["sections"],
  status?: InformationPage["status"]
): InformationPage => ({ eyebrow, title, lede, sections, status });

export const informationPages: Record<string, InformationPage> = {
  "/docs/deployment": makePage("DOCUMENTATION", "Production deployment", "THANATOS uses Vercel for the Next.js frontend and persistent hosts for the Express API and BullMQ worker.", [
    { title: "Vercel project root", body: "The website project uses apps/web as its root directory and the Next.js framework.", paragraphs: ["The monorepo lockfile lives at the repository root. The configured install command returns to that root and runs `npm ci`, which requires package.json and package-lock.json to remain synchronized."] },
    { title: "Frontend environment", body: "Set NEXT_PUBLIC_API_URL to the API's HTTPS origin and /api/v1 base path. Set SITE_URL or NEXT_PUBLIC_SITE_URL to the website's canonical HTTPS origin.", paragraphs: ["For server-side API rewrites, configure FIELDNOTES_API_INTERNAL_URL or THANATOS_API_INTERNAL_URL when the API origin differs from the browser-facing URL. Avoid hard-coded deployment hosts in rewrite rules."] },
    { title: "API", body: "Build and run apps/api as a persistent service. Run migrations before release, use /ready for traffic eligibility and supply PostgreSQL, Redis, signing keys, storage and email configuration." },
    { title: "Worker", body: "Build and run apps/worker as a separate always-on process using the same Redis instance and queue name as the API. Configure restart-on-failure and observe fieldnotes:worker:last-seen." },
    { title: "External dependencies", body: "Managed PostgreSQL, Redis, object storage, transactional email and OAuth credentials are operator-supplied. No production deployment is claimed until those services are configured and verified." }
  ]),
  "/about": makePage("ABOUT THANATOS", "Independent journalism deserves a considered home.", "THANATOS connects the private work of reporting with the public record of publication.", [
    { title: "A place for the work behind the story", body: "Journalists can organize investigations, preserve source details and notes privately, then develop articles from that research. Private workspaces remain separate from publications unless material is deliberately shared." },
    { title: "A publication built around accountability", body: "Publications provide a home for published reporting, selected references, editorial review and visible corrections. The aim is to make the reporting process easier to follow without exposing confidential working material." }
  ]),
  "/our-mission": makePage("OUR MISSION", "Make rigorous reporting easier to do.", "We are building practical tools for people who follow evidence, ask difficult questions and make their findings understandable.", [
    { title: "Research before reach", body: "The platform is designed around the work that precedes publication: collecting sources, recording context and keeping research connected to a developing story." },
    { title: "Transparency with boundaries", body: "A public reference is an intentional editorial choice. A private source, note or investigation does not become public simply because an article is published." }
  ]),
  "/our-approach": makePage("OUR APPROACH", "Useful tools, clear boundaries.", "THANATOS joins a private research studio to a public publishing workflow while keeping each environment distinct.", [
    { title: "Keep the record connected", body: "Investigations, notes, source records and drafts are organized together so writers can return to the evidence behind their work." },
    { title: "Publish deliberately", body: "Articles move through submission and editorial review before publication. Authors choose which source references readers can see." }
  ]),
  "/platform": makePage("PLATFORM", "One workflow, from first lead to published story.", "THANATOS brings private investigation workspaces and public editorial publications together without making them the same thing.", [
    { title: "Private research", body: "Create investigations, add sources, write notes and keep a timeline. Access is controlled by investigation membership, not publication membership." },
    { title: "Editorial publishing", body: "Create publications, draft stories, submit them for review and publish approved work with selected public references and a correction record." },
    { title: "Built on a clear boundary", body: "Publication editors receive the article and its review context; private investigation notes and unselected source material are not automatically shared." }
  ]),
  "/features": makePage("FEATURES", "Tools for careful reporting.", "The current product focuses on the connected steps journalists and editors use to research, write, review and publish.", [
    { title: "Investigations and source records", body: "Keep source details, research notes and timeline events organized inside private investigations. Uploads use the configured private storage path." },
    { title: "Drafting and references", body: "Write and revise article drafts, preserve versions and attach specific sources as public references when they are appropriate for readers." },
    { title: "Review and corrections", body: "Submit articles to publication editors, track editorial decisions, publish approved work and attach corrections to a public article." }
  ]),
  "/investigations": makePage("INVESTIGATIONS", "A private workspace for the work behind the story.", "Organize leads, source records, working notes and dated events in one investigation. The research workspace is available after signing in.", [
    { title: "Keep research in context", body: "An investigation can hold source records, private notes and timeline entries. Access is checked against its members and does not follow automatically from publication membership." },
    { title: "Move a story forward", body: "Draft articles alongside research and explicitly choose whether a source should appear as a public reference. Start an investigation from your research studio." }
  ]),
  "/research-workspaces": makePage("RESEARCH WORKSPACES", "Private by default. Shared with intention.", "Each investigation is a working space for source material, notes and timeline events—not a public page.", [
    { title: "Access follows membership", body: "Only authorized investigation members can retrieve its private materials. A publication editor does not gain access to an investigation merely by reviewing a submitted article." },
    { title: "Confidentiality is not anonymity", body: "The product encrypts designated private fields and uploaded file contents at rest. This is not end-to-end encryption and does not, by itself, guarantee anonymity or protection from every threat." }
  ]),
  "/source-library": makePage("SOURCE LIBRARY", "Keep source records close to the reporting.", "Record source titles, links, notes and files in the context of an investigation, then select what belongs in a published article's references.", [
    { title: "Private research records", body: "Source records are stored for authorized research use. The public article endpoint only returns references explicitly associated with a published story." },
    { title: "Uploads and storage", body: "The API supports source-file uploads through its configured local or Azure Blob Storage backend. Private files are served through an access-checked application route rather than a public listing." }
  ]),
  "/editorial-workflow": makePage("EDITORIAL WORKFLOW", "A clear path from draft to publication.", "Authors can submit drafts to a publication; authorized editors can review, request revisions, approve or reject a submission.", [
    { title: "Review with context", body: "Editors receive article content and review comments. Private investigations, notes and sources remain outside the editorial submission unless an author shares content in the article." },
    { title: "Publish after approval", body: "Only approved articles can be published by a publication owner or editor. The product records article versions and published corrections." }
  ]),
  "/corrections": makePage("CORRECTIONS", "Make changes visible in the public record.", "Published articles can carry a dated correction or update so readers can understand how the record changed.", [
    { title: "Clear correction history", body: "Correction entries include a category, description and timestamp. When revised article text is saved, the previous article version is retained." },
    { title: "Editorial responsibility", body: "A correction feature supports accountability; it does not replace a publication's own standards, fact-checking or legal review." }
  ]),
  "/developers": makePage("DEVELOPER RESOURCES", "An honest guide to the current API.", "The THANATOS API is versioned under /api/v1. These pages describe routes present in the application today; endpoints that do not exist are not presented as available.", [
    { title: "Start with the implemented surface", body: "Public discovery, authentication, publication, article, investigation, file, editorial review and correction routes are implemented. See the API overview for route groups and access requirements." },
    { title: "No published SDKs or webhook guarantees", body: "There are currently no official SDKs or webhook delivery endpoints. Those capabilities are marked as planned rather than documented as available." }
  ]),
  "/developers/api": makePage("API OVERVIEW", "The current API, by route group.", "Base path: /api/v1. JSON endpoints use standard HTTP status codes. Authenticated routes use the THANATOS session cookie; public discovery routes do not require a session.", [
    { title: "Public routes", body: "GET `/public/articles` supports q, section, format, topic, publication, author, since, and contentType filters, plus numeric page/pageSize pagination (default pageSize 12, maximum 50). Search matches title, subtitle, and excerpt. GET `/public/publications` uses numeric page/pageSize pagination (default and maximum 50). Detail routes are GET `/public/publications/:slug`, GET `/public/articles/:publicationSlug/:articleSlug`, and GET `/public/authors/:username`." },
    { title: "Unauthenticated discovery request", body: "This local example requests a public article listing. The API returns an articles array and numeric pagination metadata; no session cookie is required for this public route.", codeLanguage: "bash", code: "curl --get \"http://localhost:4000/api/v1/public/articles\" \\\n  --data-urlencode \"q=field notes\" \\\n  --data \"page=1\" \\\n  --data \"pageSize=12\"" },
    { title: "Authentication", body: "POST /auth/register normalizes the email, stores the password hash and verification-token hash atomically, and reports email-delivery failures instead of returning success. GET /auth/verify-email?token=... verifies it; POST /auth/resend-verification can resend the link. POST /auth/login creates a session after verification; POST /auth/logout clears it; GET /auth/me returns the current account. POST /auth/add-password adds email-and-password sign-in to an OAuth account after a recent sign-in, without replacing an existing password. POST /auth/request-password-reset and POST /auth/reset-password recover a password. Google and GitHub OAuth are available when configured; matching email addresses are never merged automatically. Production signup is disabled unless enabled; password signup requires both ALLOW_PUBLIC_SIGNUP=true and ALLOW_PASSWORD_SIGNUP=true. Auth limits use Redis, including per-IP and per-email limits on sensitive actions." },
    { title: "Research, articles and editorial", body: "Authenticated routes include GET/POST /investigations, GET/PATCH /investigations/:id, source/note/timeline creation under an investigation, POST /files/:sourceId, GET /files/:fileId/content, article create/read/update/submit/reference/publish routes, publication create/list, editorial submission list/review, and article corrections. Investigation and publication roles are checked by the API." },
    { title: "Current limitations", body: "Public article search matches title, subtitle, and excerpt; article and publication listings support numeric page/pageSize pagination but do not expose cursor pagination. Webhooks and public SDKs are not implemented. Errors use a JSON `{ error }` response; protected routes return 401 when a session is missing and authorization failures do not disclose private records." }
  ]),
  "/developers/authentication": makePage("API AUTHENTICATION", "Email-verified sessions for the web application.", "The API uses an HttpOnly session cookie for its browser-based authentication flow. Passwords use bcrypt; verification and reset tokens are single-use, expire after 30 minutes, and are stored as hashes.", [
    { title: "Sign in and registration", body: "Register with an email address, name and matching password confirmation of 12–128 characters. Emails are trimmed and normalized before lookup and storage. Verify the emailed link before signing in. Account creation and its hashed verification token are persisted together; if delivery fails, the API returns an error and the unverified account can request a resend after delivery is restored. Password-reset requests use a generic response; resetting a password invalidates prior sessions. Google and GitHub OAuth are also available when configured." },
    { title: "OAuth account passwords", body: "An OAuth user can add an email-and-password sign-in method in Settings → Account → Security. The API requires a session established within the previous ten minutes, stores a bcrypt hash on the existing account, and refuses to overwrite an existing password." },
    { title: "Recovery endpoints", body: "POST /auth/resend-verification resends verification instructions; POST /auth/request-password-reset starts password recovery; POST /auth/reset-password consumes the emailed token and sets a new password. Email delivery uses the API's server-only SMTP settings." },
    { title: "Request access", body: "Browser API requests include credentials. Do not copy a user's session cookie into logs, client-side storage or shared examples. Protected endpoints enforce authentication and role checks." },
    { title: "Google OAuth callback", body: "Configure the callback route at `/api/v1/auth/google/callback` on the selected public API or proxied site origin. Set GOOGLE_REDIRECT_URI to that exact HTTPS URL and register the identical URL with the OAuth provider.", paragraphs: ["When the site proxies /api/v1 to a separate API origin, verify that the proxy forwards the callback request and that the API's configured redirect URI uses the same public origin users will reach. Do not reuse a preview URL for production OAuth configuration."] }
  ]),
  "/developers/webhooks": makePage("DEVELOPER ROADMAP", "Webhooks are not available yet.", "The current API does not deliver webhook events. Do not rely on webhook behavior for integrations.", [
    { title: "Current alternative", body: "Use the documented HTTP routes and their current response behavior. There is no event signing secret, retry policy or delivery guarantee to configure at this time." }
  ], "coming-soon"),
  "/developers/changelog": makePage("DEVELOPER ROADMAP", "A public changelog is not available yet.", "A maintained public API changelog has not been published. Route availability is described in the API overview.", [
    { title: "Current API version", body: "The application mounts its API at /api/v1. Breaking-change policy and version support windows have not yet been published." }
  ], "coming-soon"),
  "/developers/status": makePage("SERVICE STATUS", "No public status feed is configured.", "THANATOS does not currently publish a hosted service-status page or uptime history.", [
    { title: "Self-hosted deployments", body: "For a local deployment, inspect Docker Compose health for the API, PostgreSQL and Redis services. The API health route is /health on the API host." }
  ], "coming-soon"),
  "/use-cases/independent-journalists": makePage("FOR JOURNALISTS", "A working home for independent reporting.", "Keep investigations, sources and notes organized, then publish stories through an editorial workflow when you are ready.", [
    { title: "From lead to article", body: "A private investigation can hold source details and working notes. Drafts can be connected to a publication and submitted for editorial review." },
    { title: "Keep the boundary clear", body: "Private research does not become public by default. Authors choose which source references are shown on a published article." }
  ]),
  "/use-cases/investigative-writers": makePage("FOR WRITERS", "Make long investigations easier to manage.", "Bring source records, notes and a developing draft together while keeping the article's evidence traceable.", [
    { title: "Organize research", body: "Use investigation records and timeline events to preserve context as the reporting develops. Keep notes private to the investigation." },
    { title: "Publish with references", body: "Select source records for public reference when the story is ready. Publication editors review article submissions without automatic access to the underlying workspace." }
  ]),
  "/use-cases/editorial-organizations": makePage("FOR EDITORIAL TEAMS", "A defined review path for publication work.", "Publications can bring contributors and editors into a structured submission and approval process.", [
    { title: "Publication roles", body: "Publication owners and editors can review submissions and publish approved articles. Contributor access is limited to authorized publication actions." },
    { title: "Respect research boundaries", body: "Editorial review concerns the submitted article and review comments. Investigation membership remains separately controlled." }
  ]),
  "/use-cases/independent-publications": makePage("FOR PUBLICATIONS", "Give independent reporting a lasting public home.", "Create a publication, invite readers to its public work and maintain a visible record of published stories and corrections.", [
    { title: "Publication pages", body: "Public pages list published articles, publication details and author attribution. Drafts and submissions are excluded from public discovery." },
    { title: "Editorial process", body: "Submissions move through review and require approval before publication. Correction records remain attached to the article." }
  ]),
  "/use-cases/long-form-journalism": makePage("FOR LONG-FORM REPORTING", "Take the time to get the details right.", "Keep source context and drafts connected across a reporting process that may span many weeks.", [
    { title: "Keep notes and sources together", body: "Private notes and source records live in the investigation workspace. Dated timeline entries help retain the sequence of research." },
    { title: "A readable public story", body: "Published articles have a dedicated reading page with author information and any source references explicitly selected for readers." }
  ]),
  "/engineering": makePage("ENGINEERING", "Technology should support the reporting.", "THANATOS is built as a web application with separate public publishing and private research workflows.", [
    { title: "Practical architecture", body: "The current application uses a Next.js web client, an Express API, PostgreSQL, Redis and a background worker. Files can use local encrypted storage or configured Azure Blob Storage." },
    { title: "A precise security posture", body: "Design descriptions should match the implemented controls. Encryption at rest for selected data is not end-to-end encryption, and no anonymity guarantee is made." }
  ]),
  "/engineering/architecture": makePage("PLATFORM ARCHITECTURE", "A web application with separate research and publishing boundaries.", "The current stack uses Next.js and TypeScript for the web experience, Express for the API, Prisma with PostgreSQL for persistence, and Redis/BullMQ for background work.", [
    { title: "Application services", body: "The web application serves public pages and authenticated research views. The API owns validation, access checks and data operations; the worker handles queued notification jobs." },
    { title: "Data and file storage", body: "PostgreSQL stores application records. Redis supports BullMQ. Source files are encrypted before storage and use the configured local or Azure Blob backend." }
  ]),
  "/engineering/security": makePage("SECURITY PRINCIPLES", "Describe protections precisely; keep improving them.", "THANATOS applies server-side access checks, secure session handling, input validation, rate limits and encryption for selected private data.", [
    { title: "Implemented protections", body: "Session cookies are HttpOnly; passwords are hashed; private investigation and publication access are checked on the API; selected private fields and uploaded files are encrypted at rest." },
    { title: "What is not promised", body: "The product does not provide end-to-end encryption, anonymity, or a complete whistleblower protection system. Production operators must still configure secrets, TLS, backups, storage permissions and monitoring." }
  ]),
  "/engineering/accessibility": makePage("ACCESSIBILITY", "Readable, navigable, and usable by more people.", "THANATOS is being built with semantic page structure, keyboard-accessible controls, visible focus states and responsive layouts.", [
    { title: "Current experience", body: "The public navigation and footer support keyboard interaction; forms and application controls should expose labels and error feedback. Accessibility is an ongoing quality requirement, not a certification claim." },
    { title: "Report a barrier", body: "If a page or workflow prevents you from completing a task, use the contact route to describe the page and the assistive technology or input method involved." }
  ]),
  "/journalism/standards": makePage("JOURNALISM", "Standards belong to the publication.", "THANATOS provides editorial review and correction records; it does not replace a newsroom's independent standards or verification.", [
    { title: "Evidence and context", body: "Writers should verify claims against reliable records, represent uncertainty honestly and preserve enough context for editors to assess the work." },
    { title: "Editorial responsibility", body: "Each publication remains responsible for its commissioning, fact-checking, right-of-reply practices, legal review and decisions about publication." }
  ]),
  "/journalism/source-transparency": makePage("SOURCE TRANSPARENCY", "Show readers what supports a story—by choice.", "Article references are selected by the author for public display; private source material is not automatically exposed.", [
    { title: "A deliberate public reference", body: "When attaching a source to an article, the author can provide a public label and note. Only explicitly attached references are returned on public article pages." },
    { title: "Protect confidential details", body: "Do not include confidential source identities or private notes in a public label or note. THANATOS does not claim to provide an anonymous-source protection service." }
  ]),
  "/journalism/corrections": makePage("JOURNALISM", "Corrections should be visible and specific.", "The product supports dated correction entries on published articles and retained article versions when revised text is submitted.", [
    { title: "A record readers can find", body: "Corrections appear with the published story and include a category, description and date. Publications should explain the substance and significance of a correction clearly." },
    { title: "A tool, not a standard", body: "A technical correction log does not define a newsroom's correction thresholds or replace its editorial judgment." }
  ]),
  "/getting-started": makePage("GETTING STARTED", "Start with a publication or a private investigation.", "Create an account, establish your publication, or open the research studio to begin organizing an investigation.", [
    { title: "For a writer", body: "Register, open the research studio, create an investigation and add source records, notes or timeline events. Draft an article when you are ready." },
    { title: "For an editor", body: "Create a publication, then use the editorial review area to review submissions from authorized contributors. Publish only after approval." }
  ]),
  "/journalist-guide": makePage("JOURNALIST GUIDE", "A practical guide to the research studio.", "Use investigations for private reporting work and articles for the story you intend to submit or publish.", [
    { title: "Organize an investigation", body: "Add sources, notes and timeline entries to the investigation that owns the research. Keep confidential details out of public article references." },
    { title: "Draft and submit", body: "Write in the article editor, select a publication and explicitly attach appropriate public references. Submitting shares the article with its publication's editorial workflow." }
  ]),
  "/editor-guide": makePage("EDITOR GUIDE", "Review the article, not the journalist's private workspace.", "Editors review submissions available to their publication and can record a decision and editorial comment.", [
    { title: "Review actions", body: "An authorized editor can mark a submission in review, request a revision, approve it or reject it. The article author can revise requested changes." },
    { title: "Publication", body: "Only an owner or editor can publish an approved article. Publication membership alone does not grant investigation access." }
  ]),
  "/publication-guide": makePage("PUBLICATION GUIDE", "Set up an editorial home for your work.", "A publication has a public identity, editorial policy text and a membership-based review workflow.", [
    { title: "Create and govern", body: "The creator becomes the publication owner. Assign publication roles thoughtfully; owners and editors have review and publishing privileges." },
    { title: "Publish transparently", body: "Approved articles appear on the public publication page. Maintain editorial standards and explain corrections clearly." }
  ]),
  "/help": makePage("HELP CENTRE", "Guided support is coming soon.", "A staffed help centre and support ticket system are not yet available.", [
    { title: "Find current guidance", body: "Use the Getting Started, Journalist Guide and Editor Guide pages for the current product workflows. For a product issue, use the contact page." }
  ], "coming-soon"),
  "/contact": makePage("CONTACT", "Get in touch with the THANATOS team.", "A public support inbox is not configured in this deployment. This page does not send or store a contact message.", [
    { title: "For local development", body: "Use the repository issue tracker or your project team's established contact channel. Do not include credentials or confidential source information in a support request." }
  ], "coming-soon"),
  "/updates": makePage("UPDATES", "Product updates will be published here.", "A public release-notes feed is not yet available.", [
    { title: "Current changes", body: "The application's API version and available endpoint groups are summarized in the developer API overview." }
  ], "coming-soon"),
  "/press": makePage("PRESS & MEDIA", "Press resources are not yet available.", "THANATOS has not published a press kit, media contact or approved brand asset package.", [
    { title: "Use the product accurately", body: "For current product capabilities and limitations, refer to the platform overview and developer documentation." }
  ], "coming-soon"),
  "/legal/terms": makePage("LEGAL / DRAFT", "Terms of service", "DRAFT FOR LEGAL REVIEW — this page is not an agreement and is not legal advice.", [
    { title: "1. Acceptance and scope", body: "By creating an account or using THANATOS, a person accepts these terms. Separate publication policies may apply to work hosted by an independent publication, but they do not displace platform rules." },
    { title: "2. Eligibility and registration", body: "Users must provide accurate account information and meet the age and capacity requirements applicable in their jurisdiction. Operator confirmation is required before this draft becomes an effective eligibility clause." },
    { title: "3. Account security", body: "Users are responsible for safeguarding credentials, sessions and verified account information. THANATOS may provide session revocation and recovery controls, but the platform cannot guarantee that compromised devices or credentials remain secure." },
    { title: "4. User content", body: "Users retain ownership of original work that they submit or publish. Publishing does not transfer ownership to THANATOS." },
    { title: "5. Limited hosting licence", body: "To operate and display a user's selected content, THANATOS may need a limited, revocable licence to host, process, reproduce, transmit, adapt formatting and make the content available according to its configured public or private visibility." },
    { title: "6. Private and public content", body: "Private drafts and investigation material must not be presented as public merely because a related article exists. Publication and visibility controls must be enforced by the server." },
    { title: "7. Prohibited use", body: "Users must not violate law, infringe rights, distribute malware, impersonate others, compromise accounts, evade access controls, spam or manipulate public or private records." },
    { title: "8. Editorial responsibility", body: "Authors remain responsible for accuracy, permissions, citations and disclosure obligations. THANATOS does not guarantee peer review or fact-checking by every publication." },
    { title: "9. Moderation", body: "The platform may restrict, remove or preserve content and records when required by law, safety, security, a reported violation or a legitimate moderation process." },
    { title: "10. Suspension and termination", body: "Access may be suspended or terminated for unlawful use, serious policy violations, security threats or legal requirements. Where account deletion is requested, applicable rights and operational records must still be respected." },
    { title: "11. Availability and changes", body: "The service is provided with no promise of uninterrupted availability. Features and interfaces may change; material policy changes require notice according to the adopted policy." },
    { title: "12. Third-party services", body: "Third-party authentication, storage, email or infrastructure providers may operate under their own terms. The final operator must identify providers and transfer responsibilities accurately." },
    { title: "13. Disclaimers and limitation", body: "Except where law requires otherwise, published content and the service are provided without guarantees of accuracy or fitness. Liability limits, governing law and jurisdiction remain subject to counsel review." },
    { title: "14. Contact", body: "The effective contact addresses are not established in this draft. Operators must supply general, legal, privacy and copyright channels before adoption." }
  ], "draft"),
  "/legal/privacy": makePage("LEGAL / DRAFT", "Privacy policy", "DRAFT FOR PRIVACY AND LEGAL REVIEW — this page is not a privacy notice and is not legal advice.", [
    { title: "1. Introduction and scope", body: "This draft explains how THANATOS data may be collected, used, disclosed and retained. The actual legal operator and controller identity remain unresolved." },
    { title: "2. Controller identity", body: "The production operator must insert the legal entity name, registered address, grievance or privacy contact and applicable jurisdiction before this notice becomes effective." },
    { title: "3. Account information", body: "Account processing may include name, username, email, password credential, provider subject identifiers, account status and session records." },
    { title: "4. Profile and public information", body: "Public profiles may include the display name, username, biography, avatar, website and content intentionally published under the applicable profile settings." },
    { title: "5. Publications and drafts", body: "Public documents are processed to host and display the user's publication. Private drafts are handled under their existing authorisation and should not be returned by public APIs." },
    { title: "6. Private research workspaces", body: "Investigations may contain source records, notes, timeline entries, attachments and encrypted private fields. Access is expected to follow investigation membership and server-side authorisation." },
    { title: "7. Messages and communications", body: "Direct messages may include sender, recipient, conversation membership, message content, timestamps and read state. The service does not claim end-to-end encryption." },
    { title: "8. Technical information", body: "The platform may process IP address, browser type, device characteristics, request metadata, authentication events and security logs as needed for operation and abuse prevention." },
    { title: "9. Cookies", body: "The application uses or may use an HttpOnly session cookie, OAuth state cookies and theme preference storage. Analytics and third-party cookie names must be confirmed before publication." },
    { title: "10. Processing purposes", body: "Information may be used to authenticate accounts, operate publishing and research features, enforce privacy and permissions, prevent abuse, deliver notifications and provide support." },
    { title: "11. Legal bases", body: "Applicable legal bases must be determined for the jurisdictions in which the operator is legally established or processes users. In India, the operator must consider the Digital Personal Data Protection Act, 2023 and commencement rules applicable to its processing." },
    { title: "12. Service providers", body: "Hosting, database, Redis, storage, email and authentication providers are operator-supplied dependencies. No provider name or transfer mechanism should be published until verified." },
    { title: "13. International transfers", body: "A final notice must disclose actual regions and contractual or statutory safeguards for cross-border processing." },
    { title: "14. Security", body: "The implementation uses authenticated sessions, server-side checks, password hashing, input validation and selected encryption controls. No security certification or guaranteed breach-free state is claimed." },
    { title: "15. Retention and deletion", body: "Retention periods and backup behaviour require actual system verification. Account deletion, draft removal and published-record preservation must be explained separately." },
    { title: "16. Rights", body: "Where applicable, users may request access, correction, deletion, portability or objection. Identity verification and legal exceptions must be explained in the adopted notice." },
    { title: "17. Children's privacy", body: "The operator must state its intended minimum age and measures for processing children's information under the applicable jurisdiction." },
    { title: "18. Changes and contact", body: "Policy changes require an effective date and notice appropriate to their significance. Privacy, complaint and grievance channels remain to be inserted after operator confirmation." }
  ], "draft"),
  "/legal/cookies": makePage("LEGAL / DRAFT", "Cookie policy", "DRAFT FOR LEGAL REVIEW — confirm the deployed application's cookie and storage behavior before publication.", [
    { title: "1. Essential session cookie", body: "The application authenticates browser sessions with a server-backed HttpOnly session cookie named fieldnotes_session. It is used for account identity and protected API access, not for public article analytics." },
    { title: "2. OAuth state cookies", body: "When Google or GitHub OAuth is configured, provider-specific state cookies may protect callback initiation and are intended to be short-lived." },
    { title: "3. Preference storage", body: "The thanatos-theme preference is stored in browser local storage. This is a preference rather than a server-known analytics identifier." },
    { title: "4. Analytics", body: "No analytics provider is asserted here until installation and deployment configuration are verified." },
    { title: "5. Third-party cookies", body: "Authentication provider and embedded third-party content, if used, may set cookies. Their names and purposes must be listed after actual deployment verification." },
    { title: "6. Controls", body: "Users can control cookies through browser settings and may remove preferences. Blocking essential authentication cookies may prevent sign-in or protected features." },
    { title: "7. Consent", body: "Consent requirements depend on jurisdiction and actual cookie classification. Operators must verify banner and consent behavior before legal adoption." },
    { title: "8. Changes", body: "This document must be updated whenever a cookie, storage mechanism or third-party service is added or removed." }
  ], "draft"),
  "/legal/acceptable-use": makePage("LEGAL / DRAFT", "Acceptable use policy", "DRAFT FOR LEGAL REVIEW — this page is not an enforceable policy.", [
    { title: "1. Lawful use", body: "Users must comply with applicable law and must not use THANATOS to facilitate fraud, unlawful surveillance, malware, trafficking, threats or other prohibited conduct." },
    { title: "2. Account integrity", body: "Do not share or misuse accounts, credentials or session tokens; impersonate another person or entity; bypass authentication; or automate abusive access." },
    { title: "3. Privacy and confidentiality", body: "Do not publish private communications or personal information without authorization. Private investigation material must not be exposed through public fields or public publishing actions." },
    { title: "4. Research integrity", body: "Do not fabricate evidence, falsify data, misrepresent sources or present AI-generated citations as verified material." },
    { title: "5. Abuse prevention", body: "Do not spam, scrape unauthorized private content, harass users or manipulate follows, likes, reposts or discovery." },
    { title: "6. Reporting", body: "Users may report content or account behavior through the channels established by the operator. Reports should include specific evidence without exposing unnecessary private data." },
    { title: "7. Enforcement", body: "Violations may lead to content restriction, account suspension or termination, subject to adopted due-process and appeal procedures." }
  ], "draft"),
  "/legal/content-policy": makePage("LEGAL / DRAFT", "Content policy", "DRAFT FOR LEGAL AND EDITORIAL REVIEW — this page does not determine publication eligibility.", [
    { title: "1. Scope", body: "This policy governs public publications and work, profiles, submissions and private communications to the extent platform operations can reasonably review them." },
    { title: "2. Illegal content", body: "Content that violates applicable law or threatens users or the public may be restricted or preserved for legal handling." },
    { title: "3. Harassment and threats", body: "Targeted harassment, intimidation and credible threats are prohibited. Editorial disagreement does not excuse abuse." },
    { title: "4. Hate and discrimination", body: "Hateful abuse aimed at protected characteristics is prohibited. Academic analysis should be framed with context and should not become demeaning or inciting conduct." },
    { title: "5. Impersonation and fraud", body: "Misleading impersonation, deceptive credentials and fraudulent solicitation are not allowed." },
    { title: "6. Privacy violations", body: "Do not publish intimate, confidential or identifying information without a lawful and editorially responsible basis." },
    { title: "7. Copyright and research misconduct", body: "Unlicensed reproduction, plagiarism, fabrication and falsification may lead to correction, removal or account restrictions." },
    { title: "8. Manipulated media", body: "Misleading synthetic or manipulated media must be disclosed and may be restricted where it risks serious deception or harm." },
    { title: "9. Reporting and appeals", body: "The final operator must publish the reporting, review and appeal mechanism and identify the role of independent publications in editorial decisions." }
  ], "draft"),
  "/legal/copyright": makePage("LEGAL / DRAFT", "Copyright policy", "DRAFT FOR LEGAL REVIEW — this page is not legal advice or a takedown procedure.", [
    { title: "1. Ownership", body: "Authors retain ownership of original work that they submit or publish. Platform rules do not grant THANATOS ownership of user-created content." },
    { title: "2. Limited licence", body: "A user grants only the hosting, formatting, processing, transmission and display licence needed to operate the service and present content according to the selected visibility." },
    { title: "3. Third-party material", body: "Authors must have permission to use quotations, images, datasets and other third-party material, and must provide appropriate attribution." },
    { title: "4. Infringement notice", body: "A notice must identify the copyrighted work, the infringing location, the claimant's contact details and a good-faith statement under applicable law." },
    { title: "5. Review", body: "The operator may remove or restrict material while a valid complaint is reviewed, preserve related records and notify affected parties where appropriate." },
    { title: "6. Counter-notification", body: "Where applicable law permits, a rights holder or uploader may submit a counter-notification identifying the removed work and the basis for restoration." },
    { title: "7. Repeat infringement", body: "The operator must define and lawfully apply an escalation process for repeat infringement, without claiming an unsupported automated detection system." },
    { title: "8. Contact", body: "The designated copyright contact and address remain placeholders until a monitored channel is verified." }
  ], "draft"),
  "/legal/editorial-standards": makePage("EDITORIAL POLICY / DRAFT", "Editorial standards", "DRAFT FOR PUBLICATION REVIEW — THANATOS provides workflow tools but does not set standards for every publication.", [
    { title: "Review required before adoption", body: "A final standard should describe verification, sourcing, conflicts of interest, corrections, right of reply, sensitive material and the independent editorial accountability of each publication." }
  ], "draft"),
  "/legal/corrections": makePage("EDITORIAL POLICY / DRAFT", "Corrections policy", "DRAFT FOR EDITORIAL AND LEGAL REVIEW — publications should adopt and disclose their own correction standards.", [
    { title: "Review required before adoption", body: "Define how readers can report errors, who evaluates them, how material corrections are labeled, how updated text is recorded and how retractions are handled." }
  ], "draft"),
  "/legal/research-integrity": makePage("LEGAL / DRAFT", "Research integrity policy", "DRAFT FOR RESEARCH AND LEGAL REVIEW — actual misconduct procedures and responsible persons must be supplied before publication.", [
    { title: "Evidence and attribution", body: "The final policy must define responsible authorship, source attribution, data handling, reproducibility expectations, conflicts of interest and misconduct reporting." },
    { title: "No institutional assurance", body: "THANATOS does not claim peer review, institutional affiliation, certification or external indexing unless a configured publication explicitly establishes that process." }
  ], "draft"),
  "/legal/data-retention": makePage("LEGAL / DRAFT", "Data retention policy", "DRAFT FOR OPERATIONS AND LEGAL REVIEW — retention periods must be configured and verified for each deployment.", [
    { title: "Account and deletion lifecycle", body: "The implemented account deletion flow provides a configurable grace period and cancellation. Final retention of backups, audit records and legal holds must be documented by the operator." },
    { title: "Operational placeholders", body: "No production backup retention period or deletion completion SLA is asserted here. Supply and verify these values before production launch." }
  ], "draft"),
  "/legal/security": makePage("LEGAL / DRAFT", "Security disclosure policy", "DRAFT FOR SECURITY AND LEGAL REVIEW — provide monitored reporting channels before public launch.", [
    { title: "1. Reporting", body: "Security researchers may report vulnerabilities through the operator-verified security channel. Reports should include reproducible steps, affected components and the minimum proof needed." },
    { title: "2. Safe testing", body: "Testing should avoid accessing other users' private data, degrading service, destructive actions or bypassing authentication beyond the minimum proof." },
    { title: "3. Prohibited testing", body: "Do not perform denial-of-service, social engineering, credential stuffing, persistent account compromise or uncontrolled automated scanning." },
    { title: "4. Data boundaries", body: "Stop testing if you encounter private user data and do not copy, modify or retain it. Report the issue with only enough evidence to reproduce and triage." },
    { title: "5. Coordination", body: "Researchers should allow the operator time to investigate and coordinate disclosure. Publication embargoes must be agreed in writing." },
    { title: "6. Handling", body: "The operator may acknowledge, investigate, remediate, request more detail and notify affected parties where appropriate." },
    { title: "7. No bounty claim", body: "A response-time service level or bounty is not promised unless formally adopted." },
    { title: "8. Scope", body: "The final notice must identify verified domains, API hosts and excluded systems." }
  ], "draft"),
  "/legal/accessibility": makePage("LEGAL / DRAFT", "Accessibility statement", "DRAFT FOR ACCESSIBILITY REVIEW — the implementation is working toward WCAG-aligned interaction, but no conformance claim is made.", [
    { title: "Known limitations", body: "Test keyboard navigation, screen-reader behavior, contrast and responsive behavior in every production workflow before adopting a formal conformance statement." },
    { title: "Feedback", body: "Provide a monitored accessibility contact channel before publication." }
  ], "draft"),
  "/documentation": makePage("DOCUMENTATION", "THANATOS documentation", "Task-oriented guidance for using the current platform. Descriptions distinguish implemented workflows from planned capabilities.", [
    { title: "Start here", body: "Accounts and sign-in: /documentation/accounts. Research workspaces: /documentation/workspaces. Drafting: /documentation/documents and /documentation/editor. Publishing: /documentation/publishing." },
    { title: "Privacy boundaries", body: "Public articles and profiles are intentionally public. Private investigations, notes and source records are only returned to authorized members. Public references must be selected deliberately." },
    { title: "Troubleshooting", body: "For login, saving, publication or private-access problems, start with /documentation/troubleshooting. It lists observable checks and does not invent support guarantees." }
  ]),
  "/documentation/introduction": makePage("DOCUMENTATION", "Introduction", "THANATOS combines private research workflows with public editorial and publication pages.", [
    { title: "Private work", body: "Investigations contain sources, notes and timeline entries for authorized members. Private research is not automatically included in an article or public workspace." },
    { title: "Public work", body: "Publications and published articles are returned through public discovery routes. Drafts and submissions are excluded unless a public API intentionally exposes them." },
    { title: "Current scope", body: "Use this documentation only for workflows implemented in the repository. Features described elsewhere as planned are not documented as available." }
  ]),
  "/documentation/accounts": makePage("DOCUMENTATION", "Accounts and sign-in", "Create, verify and recover an account using the current authentication routes.", [
    { title: "Registration", body: "The sign-up form sends account details to the API. Password registration is disabled by default in production unless ALLOW_PUBLIC_SIGNUP and ALLOW_PASSWORD_SIGNUP are explicitly enabled.", paragraphs: ["A successful registration creates an unverified account; it does not create an authenticated session. The verification link must be completed before password sign-in is available. User creation and its hashed verification token are committed atomically. If delivery fails, the API reports the failure and the unverified account can request a resend once email is available."] },
    { title: "Add an account password", body: "An account created with Google or GitHub can add an email-and-password sign-in method in Settings → Account → Security. Enter and confirm a password of at least 12 characters within ten minutes of signing in with the connected provider. The password is hashed and saved to the existing account; existing passwords and linked provider identities are not replaced." },
    { title: "Email verification", body: "Where email delivery is configured, registration sends a verification link. Verification is required before password sign-in. Links expire and are consumed once.", paragraphs: ["If the message does not arrive, use the resend-verification action and check that the deployment's mail provider and sender configuration are operational. Do not share verification links or tokens."] },
    { title: "GitHub sign-in and account linking", body: "When GitHub OAuth is configured and provides a verified primary email, Continue with GitHub can register a new account if public registration is enabled, or sign in to the account already linked to that GitHub identity.", paragraphs: ["Matching email addresses never merge accounts automatically. If GitHub reports an email conflict, sign in to the intended existing account first, then open Settings → Linked accounts and connect GitHub while authenticated. A GitHub identity already linked to another account must be disconnected there before it can be linked here."] },
    { title: "Password recovery", body: "The forgot-password flow requests a reset link. Resetting a password changes the account credential and invalidates existing sessions.", paragraphs: ["The request response is intentionally generic so the interface does not confirm whether an email address belongs to an account. Reset links are single-use and time-limited."] }
  ]),
  "/documentation/workspaces": makePage("DOCUMENTATION", "Research workspaces", "Investigations are private containers for sources, notes and timelines.", [
    { title: "Create an investigation", body: "Open the research studio and create an investigation with a title and working description.", paragraphs: ["Use a clear working title and enough context for invited collaborators to understand the reporting question. Investigation access is controlled separately from publication roles."] },
    { title: "Add material", body: "Authorized members can add source records, private notes and dated timeline events. Source files use access-checked storage.", paragraphs: ["Keep the source record, note and event attached to the investigation where the research took place. File retrieval is checked by the API rather than exposed as a public directory."] },
    { title: "Keep it private", body: "Investigation membership controls private reads and edits. Publication membership is separate and does not grant research access.", paragraphs: ["Only material deliberately included in an article or its public references is intended to move into the publication workflow. Never treat a published article as a disclosure of the complete working file."] }
  ]),
  "/documentation/documents": makePage("DOCUMENTATION", "Documents and drafts", "Articles and documents use the studio, with server-side status and permission checks.", [
    { title: "Choose a collection", body: "Open /studio/articles for editorial work, or use /studio/white-papers, /studio/research-papers, /studio/research-notes, /studio/working-papers, /studio/technical-reports, /studio/research-briefs, /studio/policy-briefs, /studio/case-studies, /studio/datasets, /studio/literature-reviews or /studio/review-articles for a specific research type. Each collection lists only your documents of that type.", paragraphs: ["The content type identifies the document's intended format; it does not imply editorial acceptance, peer review, institutional approval or a specific citation style."] },
    { title: "Create and edit", body: "Choose Create in a collection to open the shared editor with that document type selected. Open a row to edit the document by its ID. Search, status filters and sorting only change the current collection view.", paragraphs: ["The API remains the source of truth for document ownership and status. Switching tabs, sorting or searching does not change the saved article record."] },
    { title: "Archived documents", body: "Archived work remains visible in Studio and can be found by selecting the Archived status. Public discovery pages do not show archived documents." },
    { title: "Save and recover", body: "Saving persists article fields and content. A successful save state is shown only after the API confirms the update." },
    { title: "Visibility", body: "Drafts, submissions and private documents are not public. Published routes require the article to be PUBLISHED and public visibility rules to pass.", paragraphs: ["A document appearing in your Studio collection is not evidence that it appears in public search. Verify its publication state and public article page separately."] }
  ]),
  "/documentation/white-papers": makePage("USER GUIDE", "Write and publish a white paper", "A white paper makes a defined problem, evidence base, analysis and proposed response legible to a specific audience. In THANATOS, its content type is a document classification—not a review outcome or endorsement.", [
    { title: "Who can use this page", body: "The Studio collection and editor require an authenticated account. The API returns only documents owned by the signed-in author for this personal collection. Support staff do not gain access to a white paper through the support-ticket role." },
    { title: "Create a private draft", body: "Sign in and open Studio → White Papers, or go directly to /studio/white-papers. Choose Create White Paper to create a WHITE_PAPER document and open its ID-based editor. Creation saves a draft; it does not submit or publish it." },
    { title: "Use the document fields", body: "The editor provides fields for Executive summary, Problem statement, Scope, Methodology, Analysis, Findings, Limitations, Recommendations and Version. Treat these as a structured authoring aid: the current form does not require every field or validate that the prose meets a particular research standard." },
    { title: "Recommended document architecture", body: "Write for a named audience and make the decision or question explicit. A useful sequence is title and version; executive summary; problem statement and scope; context and assumptions; evidence and methodology; analysis; findings; limitations; recommendations; and references. Add appendices when supporting detail would interrupt the main argument." },
    { title: "Evidence, citations and body content", body: "Use the rich-text body for the full narrative, headings, tables or other supported content. Cite material claims close to the relevant passage and add a clearly titled References section to the body; there is no separate structured references field in the white-paper metadata form. Identify source dates, definitions and material assumptions so a reader can trace the reasoning." },
    { title: "Separate evidence from inference", body: "Distinguish observed results from interpretation and recommendations. Explain material methodology and selection criteria, state uncertainty, and disclose limits that affect applicability. Recommendations should follow from the analysis and identify important dependencies or trade-offs." },
    { title: "Save and verify", body: "Use the editor's save action and wait for API confirmation before navigating away. Reopen the document from White Papers to verify persistence. If saving fails, keep the editor open, read the error and retry; unsaved browser state is not a recovery guarantee." },
    { title: "Find and reopen work", body: "The collection shows title, status, publication context when present and last-updated date. Search matches title and content-type label. Status filtering includes drafts, review states, published records and archived records; sorting changes the current result order." },
    { title: "Review the rendered document", body: "Use Preview to check heading hierarchy, citations, tables, links and layout at the intended reading width. Confirm that the displayed title, version and body agree, and that references resolve. Preview does not change status or visibility." },
    { title: "Submit and publish", body: "Choose the route available to your account: submit the draft to a publication where you have access, or use direct publishing when enabled for your byline. Publication submissions follow that publication's editorial review; the API enforces each submission, approval and publishing permission. Follow the publication's review requirements and revise the draft in response to editorial feedback." },
    { title: "Publication status and reader expectations", body: "A published white paper is visible only when its publication status and visibility allow public access. The WHITE_PAPER type does not imply peer review, institutional approval, DOI registration, independent verification or endorsement by THANATOS. Do not describe those properties unless they are separately established and disclosed." },
    { title: "Empty, loading and failure states", body: "An empty collection invites you to create a draft; it does not imply that published research exists. While the API loads, the page shows a loading state. API failures display an error rather than fabricated records." },
    { title: "Privacy and known limits", body: "Draft content remains account-owned and is not included in public discovery. The current collection search, filters and sorting run in the browser after a collection fetch; server pagination, dedicated white-paper templates, mandatory section validation, citation-style enforcement and formal peer-review guarantees are not provided by this collection." },
    { title: "Troubleshooting", body: "If a document is missing, confirm the selected collection, type and status filter, then reload. If it still does not appear, verify that the signed-in account owns it and check the editor/API error. For help, use /support/new; do not include passwords, recovery codes or confidential source identities." }
  ]),
  "/documentation/research-collections": makePage("USER GUIDE", "Research document collections", "Studio provides typed collections for supported research and technical document categories. A collection is a personal view over saved documents, not a claim that the work has been reviewed or endorsed.", [
    { title: "Available research collections", body: "The Studio route map includes Research Papers, White Papers, Research Notes, Working Papers, Technical Reports, Research Briefs, Policy Briefs, Case Studies, Datasets, Literature Reviews and Review Articles. Each collection maps to a ContentType stored on the article record." },
    { title: "Editorial collections", body: "Articles is a separate editorial collection. Other supported content types include stories, investigations, interviews, essays, analysis, opinion, reviews and explainers. Use the category that best describes the document rather than changing the label to imply a status it does not have." },
    { title: "Create with the correct type", body: "Open a type-specific collection and choose its Create action. The selected type is passed into the shared create flow and sent to the API with the new document. Open existing rows by document ID to edit the same record." },
    { title: "Templates and document structure", body: "Templates should help authors organize sections such as abstract, methods, findings, limitations, recommendations and references. The current editor is shared across types; not every type has a dedicated form, mandatory section validation or citation format." },
    { title: "Status is not quality assurance", body: "Draft, submitted, in-review, approved, published and archived describe application workflow state. They do not establish peer review, research ethics approval, DOI registration, institutional affiliation or data validation." },
    { title: "Public and private routes", body: "Public research collection routes only surface published, public records returned by the API. A private Studio row is not a public publication. Public collections may be empty if no qualifying records exist." },
    { title: "Data and limits", body: "The API is the source of truth for ownership, content type and article status. Collection search and sort controls do not change stored records. Pagination, type-specific metadata validation and all-format export are not available in every collection." },
    { title: "Related guides", body: "For the overall document workflow, read Documents and drafts. For publishing permissions, read Publishing workflow. For white-paper creation steps, see /documentation/white-papers." }
  ]),
  "/documentation/editor": makePage("DOCUMENTATION", "Writing editor", "The rich-text editor provides formatting actions that persist as structured article content.", [
    { title: "Text formatting", body: "Available controls include paragraphs and headings, bold, italic, strike, inline code, blockquotes, lists, links and undo/redo.", paragraphs: ["Use headings to establish a readable outline and list controls for grouped items. Formatting support is provided by the shared editor; it does not replace review of the rendered publication page."] },
    { title: "Advanced content", body: "The editor package supports image and table extensions where the article UI enables them. Tables, image handling and captions should be verified in the specific workflow before relying on them.", paragraphs: ["The exact controls available can differ between editor surfaces. Confirm that an inserted element survives saving and appears correctly in preview before depending on it in a published document."] },
    { title: "Saving and recovery", body: "The editor debounces autosave through the article update API using optimistic concurrency checks. If a network save fails, a local recovery copy is stored in browser localStorage and surfaced with a Restore banner on reload.", paragraphs: ["Use the Live Preview toggle inside the editor to inspect reader typography before submitting or publishing. Wait for confirmed save status before closing the tab."] }
  ]),
  "/documentation/publishing": makePage("DOCUMENTATION", "Publishing workflow", "Publication has distinct draft, submission, review and published states.", [
    { title: "Draft", body: "Authors create and revise a draft that is not publicly discoverable.", paragraphs: ["Select the target publication and review the article's title, content and explicitly attached public references before submitting. Private research material remains separate."] },
    { title: "Submission and review", body: "An authorized submission moves the article into the publication review workflow. Editors can request revisions or approve or reject the submission.", paragraphs: ["Review actions are performed by publication roles on the submission. A request for revision returns work to the author; it does not make the article public."] },
    { title: "Editorial desk and publishing", body: "Authorized publication owners and editors manage incoming submissions at /editorial-desk with status filters, search, editor assignment, review comments, approve, request revisions, reject, reopen, and publish actions. Independent drafts can be published directly by their author with an immediate confirmation banner linking to the live URL.", paragraphs: ["After publishing, verify the public article page, BibTeX/RIS/APA citation export, and its references. Corrections are recorded separately so later changes remain attributable."] }
  ]),
  "/documentation/privacy": makePage("DOCUMENTATION", "Privacy and permissions", "THANATOS separates public content, private research and account operations.", [
    { title: "Public content", body: "Publication profiles and PUBLISHED public articles are returned through discovery routes.", paragraphs: ["Public visibility is intentional and distinct from a signed-in user's private Studio view. Review an article in its public route when checking what readers can access."] },
    { title: "Private content", body: "Private investigations and their sources, notes and timeline records require authorized investigation membership.", paragraphs: ["Publication editors do not automatically receive investigation access when an article is submitted. The API enforces each membership boundary on protected operations."] },
    { title: "Private data protection", body: "The implementation applies access checks and selected encryption controls. It does not provide end-to-end encryption or guarantee anonymity.", paragraphs: ["Do not use the platform as a substitute for a threat model, secure communications channel or newsroom source-protection procedure."] }
  ]),
  "/documentation/troubleshooting": makePage("DOCUMENTATION", "Troubleshooting", "Use observable checks to isolate account, API, publishing and deployment failures.", [
    { title: "Page cannot load", body: "Check the web deployment state and browser console. A 404 means the route is not configured; an API failure may mean NEXT_PUBLIC_API_URL or THANATOS_API_INTERNAL_URL is incorrect.", paragraphs: ["For a Vercel build that stops during install, run `npm ci` from the repository root and resolve any package.json/package-lock.json mismatch before deploying. The lockfile must contain every workspace dependency required by a clean install."] },
    { title: "Sign-in fails", body: "Confirm email verification, account status and OAuth callback configuration. Password sign-up and OAuth availability depend on server environment settings.", paragraphs: ["Check the API response and deployment logs without copying a session cookie, password-reset link or verification token into a report. Confirm that the configured callback URL exactly matches the provider registration."] },
    { title: "Publication is missing", body: "Confirm the article status is PUBLISHED and public visibility rules pass. A draft or submitted article is not expected in public discovery.", paragraphs: ["If the editor reports a successful publish but discovery is empty, verify the public article detail route and listing filters. A content type or publication membership alone does not make a draft public."] }
  ]),
  "/documentation/platform": makePage("DOCUMENTATION", "Platform concepts", "THANATOS has distinct private research, editorial review and public publication experiences.", [
    { title: "Private workspace", body: "Investigations, sources, notes and timeline records belong to authorized members." },
    { title: "Editorial workflow", body: "Drafts can be submitted to publications and reviewed by authorized owners and editors." },
    { title: "Public discovery", body: "Only public published records appear in public search and directory pages." }
  ]),
  "/documentation/research": makePage("DOCUMENTATION", "Research discovery", "The research directory presents published research and technical documents with available metadata.", [
    { title: "Document types", body: "The directory supports research papers, research notes, working papers, white papers, technical reports, policy briefs, case studies and dataset descriptions." },
    { title: "Filters", body: "Search and document-type filters use public article endpoints. Only published public work is returned." },
    { title: "Review status", body: "THANATOS does not label work peer-reviewed unless a documented publication process establishes that status." }
  ]),
  "/documentation/security": makePage("DOCUMENTATION", "Platform security", "Security guidance describes implemented controls and the boundaries they do not cover.", [
    { title: "Access control", body: "Private investigation and messaging routes require server-side membership checks." },
    { title: "Data protection", body: "Selected private fields and direct messages use server-side AES-256-GCM encryption at rest. Private research notes and direct messages also offer optional device-side AES-256-GCM encryption (`lib/e2e.ts`) storing only ciphertext, nonce, and algorithm on the server. Because automatic cross-device recipient key exchange is not deployed, device-encrypted records require sharing the passphrase-wrapped recovery key backup exported from Account Settings." },
    { title: "Reporting", body: "Use the security disclosure route only after a monitored security contact is operator-verified." }
  ]),
  "/developers/quickstart": makePage("DEVELOPER RESOURCES", "Local quick start", "Start the repository from the root workspace after installing dependencies and configuring environment variables.", [
    { title: "Install and run", body: "Run `npm ci` at the repository root so the workspace install follows the committed lockfile, configure the values in `.env.example`, and use `npm run dev` when local infrastructure is available.", paragraphs: ["If `npm ci` reports a missing package in the lockfile, regenerate the lockfile from the repository root and commit it with the manifest change before deploying. Do not work around the error with a non-reproducible install on the build server."] },
    { title: "Verify", body: "Check /live for process liveness and /ready for database and Redis readiness on the API origin." }
  ]),
  "/developers/api/errors": makePage("DEVELOPER RESOURCES", "API errors", "The API returns JSON error objects and HTTP status codes.", [
    { title: "Common status codes", body: "401 means no valid session; 403 means the request is authenticated but not authorized; 404 means the resource or route is unavailable; 422 or 400 means validation failed; 429 means rate limits were reached." },
    { title: "Identifiers", body: "Responses may include an x-request-id header. Include that identifier in an operator report, without copying secrets or private request bodies." }
  ]),
  "/developers/api/pagination": makePage("DEVELOPER RESOURCES", "Pagination", "Public article and publication listings accept numeric page and pageSize parameters; they do not currently use cursor tokens.", [
    { title: "Articles", body: "GET `/public/articles` defaults to page 1 and pageSize 12. page accepts 1–10,000 and pageSize accepts 1–50. The response includes page, pageSize, total, and totalPages in its pagination object." },
    { title: "Publications", body: "GET `/public/publications` defaults to page 1 and pageSize 50. page accepts 1–10,000 and pageSize accepts 1–50. The response includes page, pageSize, total, and totalPages." },
    { title: "Do not assume", body: "Clients must not assume next-page links or cursor tokens. Increment the numeric page parameter and use the returned totalPages value to determine whether another page is available." }
  ]),
  "/developers/rate-limits": makePage("DEVELOPER RESOURCES", "Rate limits", "Sensitive authentication operations use Redis-backed limits when Redis is configured.", [
    { title: "Scope", body: "Limits may apply by IP, email or account operation. Registration, verification, password reset and login flows have separate controls." },
    { title: "Failure behavior", body: "A limited request may return HTTP 429. Applications should provide a retry path without exposing verification or account state." }
  ]),
  "/developers/security": makePage("DEVELOPER RESOURCES", "API security", "Integrations must protect cookies, credentials and private responses.", [
    { title: "Session handling", body: "Browser requests should use the configured HttpOnly cookie and credentials behavior. Do not place session tokens in local storage or frontend environment variables." },
    { title: "Input and output", body: "Validate inputs, avoid logging private bodies, and enforce origin, CORS and authorization behavior on the API." }
  ]),
  "/legal": makePage("LEGAL CENTRE", "Draft policies and public terms", "These documents are implementation drafts. They are not effective legal notices until the operator completes factual review and formal adoption.", [
    { title: "Read the scope", body: "Terms: /legal/terms. Privacy: /legal/privacy. Cookies: /legal/cookies. Content: /legal/content-policy. Copyright: /legal/copyright." },
    { title: "Operations", body: "Data retention: /legal/data-retention. Security: /legal/security. Accessibility: /legal/accessibility. Community: /legal/community-guidelines. AI: /legal/ai-policy." },
    { title: "Unresolved facts", body: "See docs/LEGAL_FACTS_REQUIRED.md in the repository. Do not infer legal entity, jurisdiction, provider or retention information from a page." }
  ], "draft"),
  "/legal/community-guidelines": makePage("LEGAL / DRAFT", "Community guidelines", "DRAFT FOR EDITORIAL AND LEGAL REVIEW.", [
    { title: "1. Good-faith participation", body: "Engage with ideas, evidence and publication standards rather than targeting people or private identities." },
    { title: "2. Respect and disagreement", body: "Disagreement is allowed when it remains factual and civil. Harassment, threats and demeaning conduct are prohibited." },
    { title: "3. Attribution", body: "Credit sources and distinguish reporting, opinion and analysis. Do not present copied or generated material as original." },
    { title: "4. Anti-manipulation", body: "Do not coordinate spam, fake engagement, platform evasion or deceptive follows, likes and reposts." },
    { title: "5. Privacy", body: "Do not publish private communications, protected identities or confidential source information without authority." },
    { title: "6. Reporting", body: "Reports should describe the exact content, rule and evidence. Do not publicly redistribute sensitive material." },
    { title: "7. Enforcement", body: "Moderation may include warning, removal, restriction or suspension. Independent publication decisions do not displace platform safety rules." },
    { title: "8. Appeals", body: "A monitored appeal route and review period must be adopted before the guideline becomes effective." }
  ], "draft"),
  "/legal/ai-policy": makePage("LEGAL / DRAFT", "AI policy", "DRAFT FOR EDITORIAL AND LEGAL REVIEW.", [
    { title: "1. Human accountability", body: "Authors and editors remain responsible for content assisted by AI tools. Accountability cannot be delegated to software." },
    { title: "2. Disclosure", body: "AI assistance should be disclosed according to the publication's policy and any applicable legal or institutional requirement." },
    { title: "3. Verification", body: "Facts, quotations, citations and source URLs must be checked by a person. Generated references must not be presented as verified." },
    { title: "4. Research integrity", body: "AI output must not fabricate data, methods or findings. Authors must identify real sources and preserve limitations." },
    { title: "5. Copyright", body: "Users must not generate or publish infringing reproductions or present third-party copyrighted material as their own." },
    { title: "6. Automated moderation", body: "Any automated moderation or ranking must remain reviewable and must not be represented as a definitive editorial judgment." },
    { title: "7. No detection guarantee", body: "THANATOS does not claim reliable AI-generated-content detection or a guaranteed ability to identify manipulated media." },
    { title: "8. User control", body: "The adopted policy should explain whether users can opt out of, inspect or challenge automated platform features." }
  ], "draft"),
  "/legal/third-party-services": makePage("LEGAL / DRAFT", "Third-party services", "DRAFT FOR PRIVACY AND LEGAL REVIEW.", [
    { title: "Provider disclosure", body: "The final policy must identify the hosting, database, storage, email, authentication and analytics providers actually used by the production deployment." },
    { title: "Changes", body: "Provider or transfer changes must update this policy and the privacy data map." }
  ], "draft"),
  "/legal/disputes": makePage("LEGAL / DRAFT", "Disputes", "DRAFT FOR OPERATOR AND LEGAL REVIEW.", [
    { title: "Jurisdiction", body: "Governing law, venue and any required dispute process cannot be stated until the operator's jurisdiction is confirmed." },
    { title: "Good-faith resolution", body: "A final notice should give users a path to raise account, privacy, copyright or publication concerns before external dispute procedures." }
  ], "draft"),
  "/legal/author-terms": makePage("LEGAL / DRAFT", "Author terms", "DRAFT FOR LEGAL AND EDITORIAL REVIEW.", [
    { title: "Rights and responsibilities", body: "Final terms must confirm authors retain their intellectual-property rights and grant only the hosting, display and operation permissions needed to provide the service." },
    { title: "Publishing responsibility", body: "Authors remain responsible for accuracy, permissions, citations and disclosure obligations specific to their work." }
  ], "draft"),
  "/legal/publication-terms": makePage("LEGAL / DRAFT", "Publication terms", "DRAFT FOR LEGAL AND EDITORIAL REVIEW.", [
    { title: "Publication operator", body: "A publication has responsibilities for its editorial process, member actions and independently adopted standards." },
    { title: "Platform separation", body: "A publication's policies do not change platform terms or public/private access rules. Platform rules and publication rules should be cross-referenced clearly." }
  ], "draft"),
  "/editorial-standards": makePage("EDITORIAL STANDARDS", "Platform context and publication responsibility", "THANATOS provides editorial workflow tools. It does not set or guarantee every publication's verification practices.", [
    { title: "Accuracy and verification", body: "Claims should be checked against reliable sources. Uncertainty and limitations should not be hidden or presented as settled facts." },
    { title: "Attribution", body: "Give credit for evidence and distinguish reporting, opinion and published analysis. Do not present copied or generated material as original without disclosure and permission." },
    { title: "Corrections", body: "Publications should explain material corrections and retractions clearly. The product can preserve versions and attach dated corrections." },
    { title: "Independent standards", body: "A hosted publication may adopt its own policy. Platform rules apply separately and do not represent a publication's editorial judgment as peer review." }
  ]),
  "/research-integrity": makePage("RESEARCH INTEGRITY", "Principles for responsible research publication", "These principles apply to authors and publications using THANATOS. They do not replace institutional ethics review or documented peer review.", [
    { title: "Originality and attribution", body: "Identify original work, cite sources and distinguish reused or derived material. Do not fabricate data, quotations or references." },
    { title: "Methods and limitations", body: "Describe material methods and limitations where relevant. Reproducible work should identify the information readers need to assess or reproduce it." },
    { title: "Ethics and conflicts", body: "Authors should disclose conflicts and follow applicable ethical requirements. Human-subject or sensitive-data obligations remain the author's and publication's responsibility." }
  ]),
  "/author-guidelines": makePage("EDITORIAL GOVERNANCE", "Author guidelines", "Authors are responsible for the claims, sources and permissions associated with their work.", [
    { title: "Prepare", body: "Identify document type, title, summary, authors, sources and applicable limitations before submission." },
    { title: "Submit", body: "Submitting does not guarantee approval or publication. The publication's editors may request revision or reject the submission." },
    { title: "Revise", body: "Preserve reader trust by documenting material changes and corrections." }
  ]),
  "/submission-guidelines": makePage("EDITORIAL GOVERNANCE", "Submission guidelines", "Submission requirements vary by publication. The platform does not impose peer review automatically.", [
    { title: "Choose a publication", body: "Confirm that the publication accepts the document type and review process applicable to your work." },
    { title: "Submit a complete draft", body: "Use the article editor and include relevant citations and public references. Private notes and sources should not be exposed in place of a reader-visible reference." },
    { title: "Status", body: "A submitted article remains in review until an authorized editor requests revisions, approves or rejects it." }
  ]),
  "/corrections-policy": makePage("EDITORIAL GOVERNANCE", "Corrections policy", "Publications should maintain a visible, specific record of material changes.", [
    { title: "Correction requests", body: "Readers and contributors should provide the affected passage, evidence and requested correction." },
    { title: "Correction entries", body: "Document the category, description and date. Preserve prior versions where revision text changes a published record." },
    { title: "Retraction", body: "Use a retraction notice when the underlying publication can no longer be relied upon. A label should remain visible rather than silently disappearing." }
  ]),
  "/retractions-policy": makePage("EDITORIAL GOVERNANCE", "Retractions policy", "Retraction decisions should be clear, attributable and retained in the public record.", [
    { title: "Authority", body: "The responsible publication should set who can approve a retraction and document the reason." },
    { title: "Notice", body: "A retraction notice should identify the affected work, explain the basis and clarify whether any retained text remains available for legitimate historical or research purposes." }
  ]),
  "/conflicts-of-interest": makePage("EDITORIAL GOVERNANCE", "Conflicts of interest", "Authors and editors should disclose interests that could reasonably affect interpretation or publication decisions.", [
    { title: "Financial and professional ties", body: "Disclose relevant funding, employment, ownership or advisory relationships under the publication's policy." },
    { title: "Editorial independence", body: "The responsible publication should explain how conflicts are reviewed and whether independent review or recusal is used." }
  ]),
  "/source-and-citation-guidelines": makePage("EDITORIAL GOVERNANCE", "Source and citation guidelines", "Public references should be sufficient for readers to locate or evaluate the source when feasible.", [
    { title: "Attribution", body: "Identify the source, author or publisher and describe its relevance without revealing private working details." },
    { title: "Private records", body: "Confidential source identities and notes should remain in the investigation unless the author has a lawful and editorially appropriate reason to publish them." }
  ]),
  "/ai-editorial-policy": makePage("EDITORIAL GOVERNANCE", "AI-assisted editorial policy", "AI tools may assist drafting or analysis, but responsible publications require human accountability.", [
    { title: "Disclosure", body: "Follow the publication's disclosure policy. The platform does not guarantee that its own software can detect AI-generated text." },
    { title: "Verification", body: "Human authors and editors must verify AI-assisted output, citations and quotations. AI-generated fabricated sources must not be presented as real." }
  ]),
  "/overview": makePage("PLATFORM", "A connected environment for research and publication", "THANATOS connects a private research studio to public publications and article pages while keeping the two boundaries explicit.", [
    { title: "Private research", body: "Investigations organize sources, notes and timeline events for authorized members." },
    { title: "Writing and review", body: "Articles use the studio and publication review workflow. Draft and submitted states are not public." },
    { title: "Public discovery", body: "Published public articles and publications use public discovery routes." }
  ]),
  "/mission": makePage("MISSION", "Make knowledge easier to develop, examine and share", "THANATOS is intended to support careful research and transparent publication.", [
    { title: "Better context", body: "Private work should remain connected to the public record without becoming public accidentally." },
    { title: "Responsible publication", body: "Corrections, references and revision status should be clear to readers." }
  ]),
  "/approach": makePage("APPROACH", "Useful tools with clear boundaries", "The platform separates private evidence work, editorial review and public publication.", [
    { title: "Evidence before assertion", body: "Public claims should be supported and attributable." },
    { title: "Human accountability", body: "The operator, author and publication remain responsible for content and decisions." }
  ]),
  "/documentation/identity": makePage("DOCUMENTATION", "Identity and profiles", "Public profiles and account identity use profile settings and public author routes.", [
    { title: "Profile fields", body: "The settings page exposes editable name, bio, location, website and selected profile media fields." },
    { title: "Privacy", body: "Profile and contact visibility must be verified against the account privacy settings before public assumptions are made." }
  ]),
  "/documentation/formatting": makePage("DOCUMENTATION", "Formatting", "The editor exposes paragraph structure and inline formatting supported by Tiptap.", [
    { title: "Basic formatting", body: "Paragraphs, headings, bold, italic, strike, inline code, blockquotes and ordered or unordered lists are available in the editor package." },
    { title: "Links and images", body: "Links and images use configured editor extensions; upload behavior depends on the article workflow and server storage settings." },
    { title: "Verify advanced nodes", body: "Tables and other advanced nodes exist as dependencies or UI components, but end-to-end browser and rendering coverage must be confirmed before documentation describes every formatting result." }
  ]),
  "/documentation/references": makePage("DOCUMENTATION", "References", "The reference library stores bibliographic metadata for the current authenticated user.", [
    { title: "Create and import", body: "Reference entries and BibTeX import are available in the studio when the API is configured." },
    { title: "Private versus public", body: "The public article should expose only selected bibliographic fields. Private abstracts and notes must remain out of public article references." }
  ]),
  "/documentation/citations": makePage("DOCUMENTATION", "Citations", "Citations connect article bibliography entries to saved reference records.", [
    { title: "Citation keys", body: "A bibliography entry can include an optional citation key. Public rendering should use a key only if the workflow exposes it." },
    { title: "Validation", body: "DOI and BibTeX parsing behavior depends on the implemented citation library and server validation." }
  ]),
  "/documentation/publications": makePage("DOCUMENTATION", "Publications", "A publication is a public editorial or research identity with its own masthead, contributors, roles, review desk, and RSS feed.", [
    { title: "Create and masthead", body: "Signed-in users can create publication records from /publications or Studio. Each publication receives a dedicated masthead at /publications/[slug] with Documents, About, and Contributors tabs plus a live RSS feed at /api/v1/public/publications/[slug]/feed.xml." },
    { title: "Membership and distinction", body: "Owner, editor, contributor, and reader roles are enforced by the API. A document retains its own authorship and content type while belonging to at most one publication context." }
  ]),
  "/documentation/profiles": makePage("DOCUMENTATION", "Author profiles", "Public profile pages show public author identity and public work only.", [
    { title: "Find a profile", body: "Use the author route or public author search to locate a profile." },
    { title: "Privacy", body: "Private account details, draft work and workspace records are not returned as public profile data." }
  ]),
  "/documentation/collaboration": makePage("DOCUMENTATION", "Collaboration", "Collaboration is currently limited to implemented publication review and investigation membership.", [
    { title: "Investigation members", body: "The API checks investigation membership for private source and note operations." },
    { title: "Publication members", body: "Publication roles govern article review and publication actions." },
    { title: "Not yet available", body: "There is no complete real-time collaborative editor or public permission matrix in the current release." }
  ]),
  "/documentation/messaging": makePage("DOCUMENTATION", "Direct messaging", "The application includes participant-authorized one-to-one conversations and persisted messages.", [
    { title: "Start from a profile or Messages", body: "Signed-in users can choose Message on another author's profile to open Messages with that username filled in, or enter a username from /messages. Confirm the recipient and start the conversation." },
    { title: "Two-pane inbox & delivery", body: "Messages at /messages uses a fast two-pane workspace with conversation filtering, day-grouped threads, Enter-to-send / Shift+Enter newline composer, optimistic message delivery with rollback/retry on error, and adaptive polling (5s with backoff up to 30s) that pauses automatically when the browser tab is hidden." },
    { title: "Read state", body: "Opening a conversation updates the user's read state. The conversation list reports unread message counts." },
    { title: "Limits and privacy", body: "The current implementation does not provide message attachments or real-time WebSocket delivery. Messages use server-side AES-256-GCM encryption at rest by default, and offer an optional 'Encrypt on this device' toggle (`lib/e2e.ts`) storing only ciphertext, nonce, and algorithm. Because automatic peer key exchange is not deployed, recipients need the same recovery key backup from /settings#linked-accounts to decrypt device-encrypted messages." },
    { title: "Troubleshooting", body: "If a conversation is missing, confirm that you are signed in as a participant. The API intentionally does not expose another user's conversations. Reopen the conversation to refresh persisted history." }
  ]),
  "/documentation/notifications": makePage("DOCUMENTATION", "Notifications", "In-app notifications appear in the header bell dropdown and the full grouped-by-day /notifications center.", [
    { title: "Header bell & read state", body: "Signed-in users see real unread counts in the header bell dropdown with quick mark-read and mark-all-read actions backed by /notifications, /notifications/:id/read, and /notifications/read-all." },
    { title: "Types & delivery", body: "Follows, publication follows, likes, comments, direct messages, new publications, editorial review decisions, and assignments create persistent in-app notifications. Email and queue-backed delivery additionally require SMTP, Redis, and worker availability." }
  ]),
  "/documentation/exports": makePage("DOCUMENTATION", "Exports", "The platform has data-export models and route code, but browser workflows require verification.", [
    { title: "Account export", body: "Do not claim delivery or format availability until the export endpoint, worker and download route are tested end-to-end." },
    { title: "Publication export", body: "No public general-purpose document export should be presented as guaranteed." }
  ]),
  "/documentation/account-management": makePage("DOCUMENTATION", "Account management", "Account settings cover profile and notification preferences.", [
    { title: "Change account details", body: "Use the settings route for supported profile and preference fields." },
    { title: "Delete account", body: "Account-deletion data and grace behavior exist in the schema. Final deletion and backup behavior require live operator verification." }
  ]),
  "/documentation/contact-support": makePage("USER GUIDE", "Contact support and track a ticket", "Authenticated users can create a private support ticket, follow its status and reply in one thread. Ticket creation is persisted independently of email delivery.", [
    { title: "Access and privacy", body: "Sign in to open /support/new or use Contact Support from the Help Centre. The API associates every ticket with the authenticated requester. A requester can list and read only their own tickets; support-agent access is controlled by the server's SUPPORT_STAFF_EMAILS configuration." },
    { title: "Open a request", body: "Choose Account, Login, Technical issue, Editor, Publishing, Research, Privacy, Security, Copyright or Other. Enter a 5–160 character subject and a 10–5,000 character plain-text description. The API validates the category and lengths, applies an IP rate limit, encrypts the subject and message before database storage, and assigns a TH- reference." },
    { title: "What to include", body: "Describe the task, expected result, actual result, steps to reproduce, affected route and approximate time. Never include passwords, session cookies, verification codes, recovery tokens or confidential source identities. Attachments are not supported by this ticket workflow." },
    { title: "Track and reply", body: "Open Support requests to see your tickets and status. Open a ticket to read the conversation and add a reply. Replies append to the history; requesters cannot change status or read another account's ticket. A closed ticket cannot receive further replies; open a new ticket to continue." },
    { title: "Statuses", body: "OPEN indicates a new or requester-replied ticket; IN_PROGRESS indicates active handling; WAITING_ON_USER indicates a support reply; RESOLVED indicates support has marked the issue resolved; CLOSED ends the current thread. Only a configured support agent can change ticket status." },
    { title: "Email notification states", body: "Ticket email events are stored in an outbox and processed by the persistent worker. PENDING has not completed delivery, SENT means the mail provider accepted the send, BLOCKED means required delivery configuration is missing, and FAILED means automatic attempts were exhausted. A saved ticket is not proof an email was delivered." },
    { title: "Configuration and escalation", body: "The API needs SUPPORT_STAFF_EMAILS and SUPPORT_EMAIL for a staffed support path and a configured Resend or SMTP sender for email. The worker must be running and able to reach the API. If staff or email is not configured, the UI reports that condition; no response-time guarantee is made." },
    { title: "Request failures", body: "If a request fails validation, the API returns an error and the form remains available for correction. If the ticket is saved but email is blocked or failed, the reference and conversation remain available in Support requests. Retry the email only through the operator's configured delivery process; do not submit duplicate tickets unless the first did not appear." },
    { title: "Related pages", body: "Browse practical answers in /help, review privacy boundaries in /documentation/privacy, or read operational mail and worker setup in docs/SUPPORT_SYSTEM.md." }
  ]),
  "/theory": makePage("THEORY", "THANATOS Theory Corpus", "Six foundational essays describing private-vs-public sphere separation, epistemic document typing, permanent corrections, independent publications, calm discovery, and typography.", [
    { title: "Read the essays", body: "Visit /theory for the full index or open individual essays under /theory/[slug]." }
  ])
};
