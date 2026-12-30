export type InformationPage = {
  eyebrow: string;
  title: string;
  lede: string;
  sections: { title: string; body: string }[];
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
    { title: "Frontend", body: "Deploy apps/web as a Next.js project. Set NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL, SITE_URL and THANATOS_API_INTERNAL_URL to the deployed HTTPS origins." },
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
    { title: "Public routes", body: "GET /public/articles (optional q search, up to 30 results); GET /public/publications (up to 50); GET /public/publications/:slug; GET /public/articles/:publicationSlug/:articleSlug; GET /public/authors/:username." },
    { title: "Authentication", body: "POST /auth/register creates an unverified account and emails a link; GET /auth/verify-email?token=... verifies it; POST /auth/resend-verification can resend the link. POST /auth/login creates a session after verification; POST /auth/logout clears it; GET /auth/me returns the current account. POST /auth/request-password-reset and POST /auth/reset-password recover a password. Google OAuth is available at GET /auth/google and GET /auth/google/callback when configured. Production signup is disabled unless enabled; password signup requires both ALLOW_PUBLIC_SIGNUP=true and ALLOW_PASSWORD_SIGNUP=true. Auth limits use Redis, including per-IP and per-email limits on sensitive actions." },
    { title: "Research, articles and editorial", body: "Authenticated routes include GET/POST /investigations, GET/PATCH /investigations/:id, source/note/timeline creation under an investigation, POST /files/:sourceId, GET /files/:fileId/content, article create/read/update/submit/reference/publish routes, publication create/list, editorial submission list/review, and article corrections. Investigation and publication roles are checked by the API." },
    { title: "Current limitations", body: "Public article search is a simple title/excerpt match, the listing endpoints use fixed result caps, and cursor pagination, webhooks and public SDKs are not implemented. Errors use a JSON { error } response; protected routes return 401 when a session is missing and authorization failures do not disclose private records." }
  ]),
  "/developers/authentication": makePage("API AUTHENTICATION", "Email-verified sessions for the web application.", "The API uses an HttpOnly session cookie for its browser-based authentication flow. Passwords use bcrypt; verification and reset tokens are single-use, expire after 30 minutes, and are stored as hashes.", [
    { title: "Sign in and registration", body: "Register with an email address, name and password of at least 12 characters. Verify the emailed link before signing in. Password-reset requests use a generic response; resetting a password invalidates prior sessions. Google OAuth is also available when configured." },
    { title: "Recovery endpoints", body: "POST /auth/resend-verification resends verification instructions; POST /auth/request-password-reset starts password recovery; POST /auth/reset-password consumes the emailed token and sets a new password. Email delivery uses the API's server-only SMTP settings." },
    { title: "Request access", body: "Browser API requests include credentials. Do not copy a user's session cookie into logs, client-side storage or shared examples. Protected endpoints enforce authentication and role checks." },
    { title: "Google OAuth callback", body: "The default local callback is http://localhost:4000/api/v1/auth/google/callback. In production, use https://thanatos-snowy.vercel.app/api/v1/auth/google/callback and proxy /api/* to https://thanatos-api.vercel.app. Configure the exact same URL in Google Cloud Console and in GOOGLE_REDIRECT_URI." }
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
    { title: "Review required before launch", body: "Counsel must prepare and approve terms covering account eligibility, acceptable use, user content, publication responsibilities, termination, liability, governing law and dispute resolution for the operating jurisdictions." },
    { title: "No contractual effect", body: "This notice is an implementation placeholder. Do not rely on it as a contract or publish the service for production users until the final terms have been reviewed and adopted." }
  ], "draft"),
  "/legal/privacy": makePage("LEGAL / DRAFT", "Privacy policy", "DRAFT FOR PRIVACY AND LEGAL REVIEW — this page is not a privacy notice and is not legal advice.", [
    { title: "Review required before launch", body: "The final notice must describe actual data collection, purposes, legal bases where relevant, service providers, retention, user rights, international transfers, security practices and contact channels." },
    { title: "Sensitive research", body: "Operators must map every data flow and storage location, including logs, backups and uploads. Do not treat this placeholder as a complete disclosure or guarantee of source protection." }
  ], "draft"),
  "/legal/cookies": makePage("LEGAL / DRAFT", "Cookie policy", "DRAFT FOR LEGAL REVIEW — confirm the deployed application's cookie and storage behavior before publication.", [
    { title: "Review required before launch", body: "Document the session and OAuth cookies, any analytics or third-party cookies actually enabled, their purposes, lifetimes and user controls. The implementation should not claim cookies that are not used." }
  ], "draft"),
  "/legal/acceptable-use": makePage("LEGAL / DRAFT", "Acceptable use policy", "DRAFT FOR LEGAL REVIEW — this page is not an enforceable policy.", [
    { title: "Review required before launch", body: "Define prohibited conduct, reporting and moderation procedures, account enforcement, appeals and emergency handling. Ensure the policy reflects the platform's actual operational capacity." }
  ], "draft"),
  "/legal/content-policy": makePage("LEGAL / DRAFT", "Content policy", "DRAFT FOR LEGAL AND EDITORIAL REVIEW — this page does not determine publication eligibility.", [
    { title: "Review required before launch", body: "Set clear standards for lawful content, harassment, privacy, defamation risks, moderation, removal requests and the responsibilities retained by each publication." }
  ], "draft"),
  "/legal/copyright": makePage("LEGAL / DRAFT", "Copyright policy", "DRAFT FOR LEGAL REVIEW — this page is not legal advice or a takedown procedure.", [
    { title: "Review required before launch", body: "Counsel should define rights in user content, permitted platform use, notice-and-response procedures, repeat infringement handling and the responsible contact." }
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
    { title: "Responsible reporting", body: "The final policy must specify an authenticated reporting channel, acknowledgement expectations, response coordination, embargo handling and safe-harbour language." },
    { title: "No certification claim", body: "Security controls implemented in the repository do not constitute SOC 2, ISO 27001 or other certification." }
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
    { title: "Registration", body: "The sign-up form sends account details to the API. Password registration is disabled by default in production unless ALLOW_PUBLIC_SIGNUP and ALLOW_PASSWORD_SIGNUP are explicitly enabled." },
    { title: "Email verification", body: "Where email delivery is configured, registration sends a verification link. Verification is required before password sign-in. Links expire and are consumed once." },
    { title: "Password recovery", body: "The forgot-password flow requests a reset link. Resetting a password changes the account credential and invalidates existing sessions." }
  ]),
  "/documentation/workspaces": makePage("DOCUMENTATION", "Research workspaces", "Investigations are private containers for sources, notes and timelines.", [
    { title: "Create an investigation", body: "Open the research studio and create an investigation with a title and working description." },
    { title: "Add material", body: "Authorized members can add source records, private notes and dated timeline events. Source files use access-checked storage." },
    { title: "Keep it private", body: "Investigation membership controls private reads and edits. Publication membership is separate and does not grant research access." }
  ]),
  "/documentation/documents": makePage("DOCUMENTATION", "Documents and drafts", "Articles and documents use the studio, with server-side status and permission checks.", [
    { title: "Create", body: "Create an article or document from the relevant studio route. Required fields are validated by the API." },
    { title: "Save and recover", body: "Saving persists article fields and content. A successful save state is shown only after the API confirms the update." },
    { title: "Visibility", body: "Drafts, submissions and private documents are not public. Published routes require the article to be PUBLISHED and public visibility rules to pass." }
  ]),
  "/documentation/editor": makePage("DOCUMENTATION", "Writing editor", "The rich-text editor provides formatting actions that persist as structured article content.", [
    { title: "Text formatting", body: "Available controls include paragraphs and headings, bold, italic, strike, inline code, blockquotes, lists, links and undo/redo." },
    { title: "Advanced content", body: "The editor package supports image and table extensions where the article UI enables them. Tables, image handling and captions should be verified in the specific workflow before relying on them." },
    { title: "Saving", body: "The editor sends content through the article update API. Refreshing or navigation should only follow a confirmed save, because unsaved client state is not a recovery guarantee." }
  ]),
  "/documentation/publishing": makePage("DOCUMENTATION", "Publishing workflow", "Publication has distinct draft, submission, review and published states.", [
    { title: "Draft", body: "Authors create and revise a draft that is not publicly discoverable." },
    { title: "Submission and review", body: "An authorized submission moves the article into the publication review workflow. Editors can request revisions or approve or reject the submission." },
    { title: "Publish", body: "Only a publication owner or editor can publish an approved article. The public page appears only after the API confirms publication." }
  ]),
  "/documentation/privacy": makePage("DOCUMENTATION", "Privacy and permissions", "THANATOS separates public content, private research and account operations.", [
    { title: "Public content", body: "Publication profiles and PUBLISHED public articles are returned through discovery routes." },
    { title: "Private content", body: "Private investigations and their sources, notes and timeline records require authorized investigation membership." },
    { title: "Private data protection", body: "The implementation applies access checks and selected encryption controls. It does not provide end-to-end encryption or guarantee anonymity." }
  ]),
  "/documentation/troubleshooting": makePage("DOCUMENTATION", "Troubleshooting", "Use observable checks to isolate account, API, publishing and deployment failures.", [
    { title: "Page cannot load", body: "Check the web deployment state and browser console. A 404 means the route is not configured; an API failure may mean NEXT_PUBLIC_API_URL or THANATOS_API_INTERNAL_URL is incorrect." },
    { title: "Sign-in fails", body: "Confirm email verification, account status and OAuth callback configuration. Password sign-up and OAuth availability depend on server environment settings." },
    { title: "Publication is missing", body: "Confirm the article status is PUBLISHED and public visibility rules pass. A draft or submitted article is not expected in public discovery." }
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
    { title: "Data protection", body: "Selected private fields and files use encryption. The platform does not provide end-to-end encryption or guarantee anonymity." },
    { title: "Reporting", body: "Use the security disclosure route only after a monitored security contact is operator-verified." }
  ]),
  "/developers/quickstart": makePage("DEVELOPER RESOURCES", "Local quick start", "Start the repository from the root workspace after installing dependencies and configuring environment variables.", [
    { title: "Install and run", body: "Run npm install at the repository root, copy and adapt .env.example values, and use npm run dev for the web, API and worker when local infrastructure is available." },
    { title: "Verify", body: "Check /live for process liveness and /ready for database and Redis readiness on the API origin." }
  ]),
  "/developers/api/errors": makePage("DEVELOPER RESOURCES", "API errors", "The API returns JSON error objects and HTTP status codes.", [
    { title: "Common status codes", body: "401 means no valid session; 403 means the request is authenticated but not authorized; 404 means the resource or route is unavailable; 422 or 400 means validation failed; 429 means rate limits were reached." },
    { title: "Identifiers", body: "Responses may include an x-request-id header. Include that identifier in an operator report, without copying secrets or private request bodies." }
  ]),
  "/developers/api/pagination": makePage("DEVELOPER RESOURCES", "Pagination", "Some discovery endpoints use fixed result caps rather than cursor pagination.", [
    { title: "Current behavior", body: "Public article and publication listing routes document fixed limits. The global platform currently does not publish a cursor contract." },
    { title: "Do not assume", body: "Clients must not assume next-page links or cursor tokens. Those capabilities are planned unless a route explicitly returns them." }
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
    { title: "Respect and good faith", body: "Use criticism to address arguments and evidence, not to harass or impersonate people. Preserve context and attribution." },
    { title: "Reporting and appeals", body: "A final published procedure must identify a monitored reporting channel and explain the available review or appeal process." }
  ], "draft"),
  "/legal/ai-policy": makePage("LEGAL / DRAFT", "AI policy", "DRAFT FOR EDITORIAL AND LEGAL REVIEW.", [
    { title: "Human responsibility", body: "AI-assisted output remains the responsibility of the person using it. Authors must verify facts, sources and quotations and disclose AI use where required by the relevant publication." },
    { title: "No detection claim", body: "THANATOS does not claim to reliably detect AI-generated content. Automated recommendations or moderation, if enabled, must remain transparent and subject to review." }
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
  "/documentation/publications": makePage("DOCUMENTATION", "Publications", "A publication is a public editorial or research identity with its own members and articles.", [
    { title: "Create", body: "Authorized users can create publication records from the studio." },
    { title: "Membership", body: "Owner, editor and contributor roles must be enforced by the API. Publication membership is separate from investigation membership." }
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
  "/documentation/messaging": makePage("DOCUMENTATION", "Messaging", "Direct messaging is not implemented in the current application.", [
    { title: "Do not rely on chat", body: "No complete one-to-one conversation, message-history or unread-count flow should be presented as available." },
    { title: "Future work", body: "Messaging would require durable database models, authorization, rate limits and attachment controls." }
  ]),
  "/documentation/notifications": makePage("DOCUMENTATION", "Notifications", "Notification routes and preferences exist, but delivery should be confirmed before live use.", [
    { title: "Account controls", body: "Settings include in-app and email notification preferences where the API supports them." },
    { title: "Delivery", body: "Queue-backed notification delivery requires Redis and worker availability." }
  ]),
  "/documentation/exports": makePage("DOCUMENTATION", "Exports", "The platform has data-export models and route code, but browser workflows require verification.", [
    { title: "Account export", body: "Do not claim delivery or format availability until the export endpoint, worker and download route are tested end-to-end." },
    { title: "Publication export", body: "No public general-purpose document export should be presented as guaranteed." }
  ]),
  "/documentation/account-management": makePage("DOCUMENTATION", "Account management", "Account settings cover profile and notification preferences.", [
    { title: "Change account details", body: "Use the settings route for supported profile and preference fields." },
    { title: "Delete account", body: "Account-deletion data and grace behavior exist in the schema. Final deletion and backup behavior require live operator verification." }
  ]),
  "/theory": makePage("THEORY", "Forthcoming", "No theory text has been supplied. This route is informational only and does not contain invented intellectual arguments.", [
    { title: "Publication status", body: "The THANATOS theory document is forthcoming. Do not cite or summarize it until source text is supplied." }
  ], "coming-soon")
};
