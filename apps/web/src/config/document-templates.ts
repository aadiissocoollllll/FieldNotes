export type TemplateGroup = "editorial" | "research";

export type ContentType =
  | "ARTICLE" | "OPINION" | "INVESTIGATION" | "ESSAY" | "ANALYSIS"
  | "INTERVIEW" | "EXPLAINER" | "REVIEW" | "RESEARCH_PAPER"
  | "RESEARCH_NOTE" | "WORKING_PAPER" | "WHITE_PAPER" | "TECHNICAL_REPORT"
  | "RESEARCH_BRIEF" | "POLICY_BRIEF" | "CASE_STUDY" | "DATASET"
  | "LITERATURE_REVIEW" | "REVIEW_ARTICLE";

export type TemplateSection = {
  id: string;
  title: string;
  guidance: string;
  required: boolean;
  level: 2 | 3;
};

export type TemplateGuidance = {
  sectionId: string;
  text: string;
};

export type TemplateFieldDef = {
  key: string;
  label: string;
  placeholder: string;
  rows?: number;
  kind?: "text" | "textarea" | "keywords";
  helpAnchor?: string;
};

export type DocumentTemplate = {
  id: string;
  contentType: ContentType;
  group: TemplateGroup;
  label: string;
  badge: string;
  icon: string;
  description: string;
  titlePlaceholder: string;
  defaultSection: string;
  defaultFormat: string;
  directoryHref: string;
  helpAnchor: string;
  starterBody: string;
  initialBody?: string;
  sections?: TemplateSection[];
  guidance?: TemplateGuidance[];
  templateVersion?: number;
  metadata: Record<string, string | string[]>;
  fields: TemplateFieldDef[];
};

const EDITORIAL_FIELDS: TemplateFieldDef[] = [
  { key: "kicker", label: "Kicker", placeholder: "Short topic or beat label", kind: "text", helpAnchor: "editorial-article" },
  { key: "pullQuote", label: "Pull quote (optional)", placeholder: "Key statement worth highlighting", rows: 2, helpAnchor: "editorial-article" },
  { key: "referencesNote", label: "References note (optional)", placeholder: "Primary documents, records, or interviews cited", rows: 3, helpAnchor: "editorial-article" }
];

const RAW_DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  // ── EDITORIAL ────────────────────────────────────────────────────
  {
    id: "article",
    contentType: "ARTICLE",
    group: "editorial",
    label: "Article",
    badge: "Editorial",
    icon: "A",
    description: "Structured reporting or feature article with kicker, headline, subtitle, body sections, and references.",
    titlePlaceholder: "Untitled article",
    defaultSection: "NEWS_REPORTING",
    defaultFormat: "ARTICLE",
    directoryHref: "/articles",
    helpAnchor: "editorial-article",
    starterBody: "<h2>Opening</h2><p>Establish the central event, question, or finding in clear prose.</p><h2>Background and context</h2><p>Summarize prior developments and why this subject matters now.</p><h2>Reporting</h2><p>Present verified facts, primary records, and attributable viewpoints.</p><h2>What remains open</h2><p>Note unresolved questions, pending responses, or factual limits.</p><h2>References</h2><p>Attach public references in the panel below before publishing.</p>",
    metadata: { kicker: "", pullQuote: "", referencesNote: "" },
    fields: EDITORIAL_FIELDS
  },
  {
    id: "investigation",
    contentType: "INVESTIGATION",
    group: "editorial",
    label: "Investigation",
    badge: "Editorial",
    icon: "I",
    description: "In-depth public investigation built from verified records, findings, methodology, and right-of-reply notes.",
    titlePlaceholder: "Untitled investigation",
    defaultSection: "INVESTIGATIONS",
    defaultFormat: "INVESTIGATION",
    directoryHref: "/investigations",
    helpAnchor: "investigation",
    starterBody: "<h2>Summary of findings</h2><p>State the core documented findings directly and precisely.</p><h2>Methodology and records</h2><p>Explain how records were obtained, verified, and cross-checked without exposing confidential sources.</p><h2>Evidence</h2><p>Walk through primary documentation chronologically or by theme.</p><h2>Responses and right of reply</h2><p>Record outreach made to named parties and summarize responses received.</p><h2>Open questions and limitations</h2><p>State clearly what could not be independently confirmed.</p>",
    metadata: { kicker: "", lead: "", findings: "", evidence: "", questions: "", conclusion: "" },
    fields: [
      { key: "kicker", label: "Kicker", placeholder: "Investigation series or desk", kind: "text", helpAnchor: "investigation" },
      { key: "lead", label: "Central lead", placeholder: "Core investigative question", rows: 2, helpAnchor: "investigation" },
      { key: "findings", label: "Key findings", placeholder: "Summary of verified findings", rows: 3, helpAnchor: "investigation" },
      { key: "evidence", label: "Evidence summary", placeholder: "Categories of disclosable records", rows: 3, helpAnchor: "investigation" },
      { key: "questions", label: "Open questions", placeholder: "Unresolved points", rows: 2, helpAnchor: "investigation" }
    ]
  },
  {
    id: "essay",
    contentType: "ESSAY",
    group: "editorial",
    label: "Essay",
    badge: "Editorial",
    icon: "E",
    description: "Sustained argument or reflection organized around a thesis, context, counterpoint, and conclusion.",
    titlePlaceholder: "Untitled essay",
    defaultSection: "OPINION_COMMENTARY",
    defaultFormat: "OPINION",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>Thesis</h2><p>Introduce the central claim or perspective guiding this essay.</p><h2>Context</h2><p>Situate the argument in its intellectual, historical, or practical setting.</p><h2>Argument</h2><p>Develop supporting reasoning with attributable examples and citations.</p><h2>Counterpoint</h2><p>Address the strongest objection or alternative interpretation honestly.</p><h2>Conclusion</h2><p>Close with implications or the question left for readers.</p>",
    metadata: { kicker: "", thesis: "", counterpoint: "", pullQuote: "", referencesNote: "" },
    fields: [
      { key: "kicker", label: "Kicker", placeholder: "Essay section or theme", kind: "text" },
      { key: "thesis", label: "Thesis", placeholder: "Single-paragraph statement of the core argument", rows: 3 },
      { key: "counterpoint", label: "Counterpoint", placeholder: "Strongest objection considered", rows: 3 },
      { key: "pullQuote", label: "Pull quote (optional)", placeholder: "Line to highlight", rows: 2 }
    ]
  },
  {
    id: "analysis",
    contentType: "ANALYSIS",
    group: "editorial",
    label: "Analysis",
    badge: "Editorial",
    icon: "N",
    description: "Interpretive examination separating established facts from analytical judgment and implications.",
    titlePlaceholder: "Untitled analysis",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "NEWS_ANALYSIS",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>What happened</h2><p>State the factual developments being examined.</p><h2>Key drivers</h2><p>Analyze structural, institutional, or technical factors behind the record.</p><h2>Competing interpretations</h2><p>Lay out alternative readings of the evidence.</p><h2>Implications</h2><p>Discuss grounded consequences and what to watch next.</p>",
    metadata: { kicker: "", pullQuote: "", referencesNote: "" },
    fields: EDITORIAL_FIELDS
  },
  {
    id: "interview",
    contentType: "INTERVIEW",
    group: "editorial",
    label: "Interview",
    badge: "Editorial",
    icon: "Q",
    description: "Edited Q&A transcript with biographical introduction, date/context note, and editorial disclosures.",
    titlePlaceholder: "Untitled interview",
    defaultSection: "NEWS_REPORTING",
    defaultFormat: "ARTICLE",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>Introduction</h2><p>Introduce the interviewee, date, format, and context of the conversation.</p><h2>Conversation</h2><p><strong>Question:</strong> Opening question.</p><p><strong>Response:</strong> Edited answer.</p><h2>Editorial note</h2><p>State whether the transcript was edited for length or clarity and disclose any conflicts.</p>",
    metadata: { kicker: "", interviewee: "", context: "", pullQuote: "" },
    fields: [
      { key: "kicker", label: "Kicker", placeholder: "Interview series", kind: "text" },
      { key: "interviewee", label: "Interviewee", placeholder: "Name and relevant affiliation", kind: "text" },
      { key: "context", label: "Date & format note", placeholder: "When and how the interview occurred", rows: 2 }
    ]
  },
  {
    id: "explainer",
    contentType: "EXPLAINER",
    group: "editorial",
    label: "Explainer",
    badge: "Editorial",
    icon: "X",
    description: "Clear technical or policy primer defining terms, mechanics, evidence, and common misconceptions.",
    titlePlaceholder: "Untitled explainer",
    defaultSection: "TECHNOLOGY",
    defaultFormat: "TECHNICAL_EXPLAINER",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>The core question</h2><p>Define the subject and who benefits from understanding it.</p><h2>How it works</h2><p>Walk through mechanisms step by step in plain language.</p><h2>What evidence exists</h2><p>Summarize settled findings versus contested points.</p><h2>Common misconceptions</h2><p>Correct recurring misunderstandings accurately.</p><h2>Further reading</h2><p>List primary references and authoritative sources.</p>",
    metadata: { kicker: "", pullQuote: "", referencesNote: "" },
    fields: EDITORIAL_FIELDS
  },
  {
    id: "opinion",
    contentType: "OPINION",
    group: "editorial",
    label: "Opinion",
    badge: "Editorial",
    icon: "O",
    description: "Clearly labeled commentary expressing an attributable viewpoint with transparent conflict disclosure.",
    titlePlaceholder: "Untitled opinion",
    defaultSection: "OPINION_COMMENTARY",
    defaultFormat: "OPINION",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>Position</h2><p>State the viewpoint clearly at the outset.</p><h2>Supporting grounds</h2><p>Explain the evidence and values informing this position.</p><h2>Counterarguments</h2><p>Engage fairly with opposing views.</p><h2>Disclosure</h2><p>Note relevant affiliations or interests.</p>",
    metadata: { kicker: "", pullQuote: "", referencesNote: "" },
    fields: EDITORIAL_FIELDS
  },
  {
    id: "review",
    contentType: "REVIEW",
    group: "editorial",
    label: "Review",
    badge: "Editorial",
    icon: "R",
    description: "Critical appraisal of a book, report, film, tool, or publication with explicit evaluation criteria.",
    titlePlaceholder: "Untitled review",
    defaultSection: "OPINION_COMMENTARY",
    defaultFormat: "ARTICLE",
    directoryHref: "/editorial",
    helpAnchor: "editorial-article",
    starterBody: "<h2>Work under review</h2><p>Identify title, author/creator, publisher, date, and scope.</p><h2>Summary</h2><p>Describe what the work argues or delivers.</p><h2>Evaluation</h2><p>Assess strengths, weaknesses, and evidence quality against clear criteria.</p><h2>Who should read it</h2><p>Conclude with practical context for readers.</p>",
    metadata: { kicker: "", subjectWork: "", pullQuote: "", referencesNote: "" },
    fields: [
      { key: "kicker", label: "Kicker", placeholder: "Review category", kind: "text" },
      { key: "subjectWork", label: "Work under review", placeholder: "Title, author, publisher, year", kind: "text" },
      { key: "pullQuote", label: "Pull quote (optional)", placeholder: "Notable line", rows: 2 }
    ]
  },

  // ── RESEARCH ─────────────────────────────────────────────────────
  {
    id: "research-paper",
    contentType: "RESEARCH_PAPER",
    group: "research",
    label: "Research paper",
    badge: "Research",
    icon: "P",
    description: "Full scholarly format with abstract, keywords, research question, methodology, findings, limitations, and references.",
    titlePlaceholder: "Untitled research paper",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/research-papers",
    helpAnchor: "research-paper",
    starterBody: "<h2>Introduction</h2><p>Frame the research problem, scholarly context, and contribution of this paper.</p><h2>Question and background</h2><p>State the research question(s) and summarize relevant prior literature.</p><h2>Methodology</h2><p>Detail design, data sources, analytical methods, and reproducibility conditions.</p><h2>Analysis</h2><p>Present core analytical steps, tables, or models transparently.</p><h2>Findings</h2><p>Report primary results accurately, separating observations from interpretation.</p><h2>Limitations</h2><p>Identify methodological constraints, scope boundaries, and threats to validity.</p><h2>References</h2><p>Attach saved bibliographic records via Studio → References.</p>",
    metadata: { abstract: "", keywords: [], researchQuestion: "", methodology: "", findings: "", limitations: "", affiliations: "", version: "0.1" },
    fields: [
      { key: "abstract", label: "Abstract", placeholder: "Concise 150–250 word summary of question, method, findings, and limits", rows: 4, helpAnchor: "research-paper" },
      { key: "keywords", label: "Keywords (comma-separated)", placeholder: "provenance, public records, evaluation", kind: "keywords", helpAnchor: "research-paper" },
      { key: "researchQuestion", label: "Research question", placeholder: "Explicit question or hypothesis examined", rows: 2, helpAnchor: "research-paper" },
      { key: "methodology", label: "Methodology", placeholder: "Data sources, sampling, tools, and analytical approach", rows: 4, helpAnchor: "research-paper" },
      { key: "findings", label: "Results / findings", placeholder: "Key documented findings", rows: 4, helpAnchor: "research-paper" },
      { key: "limitations", label: "Limitations", placeholder: "Scope limits, missing data, and threats to validity", rows: 3, helpAnchor: "research-paper" },
      { key: "affiliations", label: "Affiliations (optional)", placeholder: "Author affiliation(s) if applicable", kind: "text" },
      { key: "version", label: "Version", placeholder: "e.g. 0.1 or 1.0", kind: "text" }
    ]
  },
  {
    id: "research-note",
    contentType: "RESEARCH_NOTE",
    group: "research",
    label: "Research note",
    badge: "Research",
    icon: "N",
    description: "Focused observation documenting summary, context, observations, open questions, and references.",
    titlePlaceholder: "Untitled research note",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/research-notes",
    helpAnchor: "research-note",
    starterBody: "<h2>Summary</h2><p>State the bounded observation or methodological note concisely.</p><h2>Observations</h2><p>Document what was observed, measured, or recorded, with dates and provenance.</p><h2>Open questions</h2><p>List unresolved questions, caveats, or follow-up work required.</p><h2>References</h2><p>Attach supporting citations and source records.</p>",
    metadata: { researchQuestion: "", background: "", observations: "", analysis: "", findings: "", uncertainties: "", openQuestions: "" },
    fields: [
      { key: "researchQuestion", label: "Question / focus", placeholder: "What this note examines", rows: 2, helpAnchor: "research-note" },
      { key: "background", label: "Context / background", placeholder: "Dates, scope, and setting", rows: 2 },
      { key: "observations", label: "Observations", placeholder: "Direct observations recorded", rows: 3 },
      { key: "uncertainties", label: "Uncertainties / limits", placeholder: "What remains provisional", rows: 2 },
      { key: "openQuestions", label: "Open questions", placeholder: "Next questions to investigate", rows: 2 }
    ]
  },
  {
    id: "working-paper",
    contentType: "WORKING_PAPER",
    group: "research",
    label: "Working paper",
    badge: "Research",
    icon: "W",
    description: "In-progress research paper documenting status, scope, preliminary findings, and next steps.",
    titlePlaceholder: "Untitled working paper",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/working-papers",
    helpAnchor: "research-paper",
    starterBody: "<h2>Status and scope</h2><p>Identify this draft as a working paper and define what is complete versus provisional.</p><h2>Methodology</h2><p>Describe current approach and data sources.</p><h2>Preliminary findings</h2><p>Summarize early findings clearly marked as subject to revision.</p><h2>Next steps</h2><p>Outline planned validation, additional data, or feedback requested.</p><h2>References</h2><p>Attach bibliographic entries used so far.</p>",
    metadata: { abstract: "", keywords: [], researchQuestion: "", methodology: "", findings: "", limitations: "", version: "0.1-working" },
    fields: [
      { key: "abstract", label: "Abstract", placeholder: "Summary of scope and preliminary work", rows: 3 },
      { key: "keywords", label: "Keywords (comma-separated)", placeholder: "working paper, topic", kind: "keywords" },
      { key: "researchQuestion", label: "Research question", placeholder: "Primary question", rows: 2 },
      { key: "methodology", label: "Methodology", placeholder: "Current method", rows: 3 },
      { key: "findings", label: "Preliminary findings", placeholder: "Provisional results", rows: 3 },
      { key: "limitations", label: "Limitations & next steps", placeholder: "Pending work and caveats", rows: 3 },
      { key: "version", label: "Status / version", placeholder: "e.g. 0.1-working", kind: "text" }
    ]
  },
  {
    id: "white-paper",
    contentType: "WHITE_PAPER",
    group: "research",
    label: "White paper",
    badge: "Research",
    icon: "WP",
    description: "Problem-focused briefing moving from executive summary and evidence to evaluation, recommendations, and limits.",
    titlePlaceholder: "Untitled white paper",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/white-papers",
    helpAnchor: "white-paper",
    starterBody: "<h2>Executive summary</h2><p>Distill the problem, evidence base, and primary recommendations.</p><h2>Problem statement</h2><p>Define the issue precisely with supporting evidence.</p><h2>Approach</h2><p>Present the proposed framework, architecture, or policy approach.</p><h2>Evaluation and methods</h2><p>Explain criteria, benchmarks, or evidence used to assess options.</p><h2>Findings</h2><p>Summarize key conclusions transparently.</p><h2>Limitations</h2><p>State assumptions, risks, and unresolved trade-offs.</p><h2>References</h2><p>Attach cited sources and records.</p>",
    metadata: { executiveSummary: "", problemStatement: "", scope: "", methodology: "", analysis: "", findings: "", limitations: "", recommendations: "", version: "0.1" },
    fields: [
      { key: "executiveSummary", label: "Executive summary", placeholder: "High-level synthesis for decision-makers", rows: 3, helpAnchor: "white-paper" },
      { key: "problemStatement", label: "Problem statement", placeholder: "Specific problem addressed", rows: 3, helpAnchor: "white-paper" },
      { key: "scope", label: "Scope", placeholder: "Boundaries and intended audience", rows: 2 },
      { key: "methodology", label: "Approach / methods", placeholder: "Evidence and evaluation criteria", rows: 3 },
      { key: "findings", label: "Findings", placeholder: "Core documented results", rows: 3 },
      { key: "recommendations", label: "Recommendations", placeholder: "Grounded actions tied to evidence", rows: 3 },
      { key: "limitations", label: "Limitations", placeholder: "Assumptions, risks, and gaps", rows: 3 },
      { key: "version", label: "Version", placeholder: "e.g. 1.0", kind: "text" }
    ]
  },
  {
    id: "technical-report",
    contentType: "TECHNICAL_REPORT",
    group: "research",
    label: "Technical report",
    badge: "Research",
    icon: "TR",
    description: "Engineering or empirical report with scope, evaluation methods, measurements, limitations, and references.",
    titlePlaceholder: "Untitled technical report",
    defaultSection: "ENGINEERING",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/technical-reports",
    helpAnchor: "technical-report",
    starterBody: "<h2>Problem and scope</h2><p>Define the system, version, environment, and question evaluated.</p><h2>Approach</h2><p>Describe architecture, procedures, and implementation choices.</p><h2>Evaluation and methods</h2><p>Record test conditions, metrics, datasets, and reproducibility notes.</p><h2>Findings</h2><p>Report measured results accurately, including negative or null results.</p><h2>Limitations</h2><p>Document failure modes, edge cases, and measurement constraints.</p><h2>References</h2><p>Link source repositories, specs, and cited papers.</p>",
    metadata: { executiveSummary: "", problemStatement: "", scope: "", methodology: "", analysis: "", findings: "", limitations: "", recommendations: "", version: "0.1" },
    fields: [
      { key: "executiveSummary", label: "Executive summary", placeholder: "Concise overview of findings", rows: 3, helpAnchor: "technical-report" },
      { key: "scope", label: "System & scope", placeholder: "Versions, environment, and constraints", rows: 2, helpAnchor: "technical-report" },
      { key: "methodology", label: "Evaluation methods", placeholder: "Benchmarks, instrumentation, and setup", rows: 3 },
      { key: "findings", label: "Measured findings", placeholder: "Observed performance or behavior", rows: 3 },
      { key: "limitations", label: "Limitations & failure modes", placeholder: "Known caveats", rows: 3 },
      { key: "recommendations", label: "Recommendations", placeholder: "Engineering follow-ups", rows: 2 },
      { key: "version", label: "Version", placeholder: "e.g. 0.1", kind: "text" }
    ]
  },
  {
    id: "research-brief",
    contentType: "RESEARCH_BRIEF",
    group: "research",
    label: "Research brief",
    badge: "Research",
    icon: "RB",
    description: "Concise synthesis connecting a research question to current evidence, recommendations, and limitations.",
    titlePlaceholder: "Untitled research brief",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/briefs",
    helpAnchor: "research-paper",
    starterBody: "<h2>Question</h2><p>State the focused question this brief answers.</p><h2>Evidence summary</h2><p>Synthesize the strongest verifiable evidence succinctly.</p><h2>Recommendations</h2><p>Outline practical takeaways supported by the evidence.</p><h2>Limitations</h2><p>Flag uncertainty and areas needing deeper research.</p><h2>References</h2><p>Attach key citations.</p>",
    metadata: { executiveSummary: "", problemStatement: "", scope: "", methodology: "", findings: "", limitations: "", recommendations: "" },
    fields: [
      { key: "executiveSummary", label: "Executive summary", placeholder: "Core takeaway in 2–4 sentences", rows: 3 },
      { key: "problemStatement", label: "Question", placeholder: "Specific question addressed", rows: 2 },
      { key: "findings", label: "Evidence summary", placeholder: "Key supporting evidence", rows: 3 },
      { key: "recommendations", label: "Recommendations", placeholder: "Grounded takeaways", rows: 3 },
      { key: "limitations", label: "Limitations", placeholder: "Evidence gaps and caveats", rows: 2 }
    ]
  },
  {
    id: "policy-brief",
    contentType: "POLICY_BRIEF",
    group: "research",
    label: "Policy brief",
    badge: "Research",
    icon: "PB",
    description: "Decision-oriented brief pairing a policy question with evidence summary, options, recommendations, and limits.",
    titlePlaceholder: "Untitled policy brief",
    defaultSection: "ENVIRONMENT_SOCIETY",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/policy-briefs",
    helpAnchor: "research-paper",
    starterBody: "<h2>Policy question</h2><p>Define the institutional decision or regulatory question.</p><h2>Evidence summary</h2><p>Summarize empirical evidence and stakeholder context.</p><h2>Policy options</h2><p>Compare feasible options including status quo and trade-offs.</p><h2>Recommendations</h2><p>Present specific, attributable recommendations.</p><h2>Limitations and risks</h2><p>Note implementation constraints, uncertainty, and unintended effects.</p><h2>References</h2><p>Attach primary citations and policy documents.</p>",
    metadata: { audience: "", keyMessages: "", policyOptions: "", executiveSummary: "", problemStatement: "", findings: "", limitations: "", recommendations: "" },
    fields: [
      { key: "audience", label: "Intended audience", placeholder: "Decision-makers or institutions addressed", kind: "text" },
      { key: "problemStatement", label: "Policy question", placeholder: "Decision context and problem", rows: 2 },
      { key: "keyMessages", label: "Key messages", placeholder: "Core evidence-backed takeaways", rows: 3 },
      { key: "policyOptions", label: "Policy options", placeholder: "Options compared and trade-offs", rows: 3 },
      { key: "recommendations", label: "Recommendations", placeholder: "Actionable recommendations", rows: 3 },
      { key: "limitations", label: "Limitations & risks", placeholder: "Uncertainty and constraints", rows: 2 }
    ]
  },
  {
    id: "case-study",
    contentType: "CASE_STUDY",
    group: "research",
    label: "Case study",
    badge: "Research",
    icon: "CS",
    description: "Contextual examination detailing setting, case description, analysis, lessons learned, and limitations.",
    titlePlaceholder: "Untitled case study",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/case-studies",
    helpAnchor: "research-paper",
    starterBody: "<h2>Context</h2><p>Describe the setting, timeframe, and why this case was selected.</p><h2>Case description</h2><p>Document events, actors, and records accurately.</p><h2>Analysis</h2><p>Interpret what happened using transparent criteria or theory.</p><h2>Lessons learned</h2><p>Distill transferable insights without overgeneralizing.</p><h2>Limitations</h2><p>Note what may not generalize beyond this specific case.</p><h2>References</h2><p>Attach cited sources.</p>",
    metadata: { context: "", caseSelection: "", objectives: "", methods: "", caseDescription: "", outcomes: "", lessons: "", limitations: "" },
    fields: [
      { key: "context", label: "Setting & context", placeholder: "Timeframe, location, and institutional setting", rows: 2 },
      { key: "caseSelection", label: "Case selection", placeholder: "Why this case was chosen", rows: 2 },
      { key: "caseDescription", label: "Case description", placeholder: "Core narrative and documented facts", rows: 3 },
      { key: "outcomes", label: "Outcomes", placeholder: "Observed results", rows: 2 },
      { key: "lessons", label: "Lessons learned", placeholder: "Transferable insights", rows: 3 },
      { key: "limitations", label: "Limitations", placeholder: "Generalizability limits", rows: 2 }
    ]
  },
  {
    id: "dataset",
    contentType: "DATASET",
    group: "research",
    label: "Dataset",
    badge: "Research",
    icon: "DS",
    description: "Structured data documentation detailing provenance, schema/fields, access conditions, rights, and limitations.",
    titlePlaceholder: "Untitled dataset",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/datasets",
    helpAnchor: "dataset",
    starterBody: "<h2>Description</h2><p>State clearly what the dataset covers and whether files are linked externally or described as metadata.</p><h2>Provenance</h2><p>Document original sources, collection dates, transformations, and cleaning rules.</p><h2>Schema and fields</h2><p>Define column names, types, units, and missing-value conventions.</p><h2>Access and usage conditions</h2><p>Specify how researchers obtain access, license terms, and citation format.</p><h2>Rights and limitations</h2><p>Record privacy reviews, known gaps, biases, and restrictions on reuse.</p>",
    metadata: { abstract: "", methodology: "", coverage: "", variables: "", collectionPeriod: "", qualityNotes: "", accessConditions: "", license: "", citation: "" },
    fields: [
      { key: "abstract", label: "Description", placeholder: "Overview of the dataset and purpose", rows: 3, helpAnchor: "dataset" },
      { key: "methodology", label: "Provenance & collection", placeholder: "Original sources, processing, and cleaning steps", rows: 3, helpAnchor: "dataset" },
      { key: "variables", label: "Schema / fields", placeholder: "Variables, types, units, and missing values", rows: 3, helpAnchor: "dataset" },
      { key: "coverage", label: "Coverage", placeholder: "Geographic and temporal boundaries", rows: 2 },
      { key: "accessConditions", label: "Access & usage conditions", placeholder: "How to access or cite the data", rows: 2 },
      { key: "license", label: "Rights / license", placeholder: "e.g. CC BY 4.0 or restricted terms", kind: "text" },
      { key: "qualityNotes", label: "Quality & limitations", placeholder: "Known gaps, errors, or bias notes", rows: 3 }
    ]
  },
  {
    id: "literature-review",
    contentType: "LITERATURE_REVIEW",
    group: "research",
    label: "Literature review",
    badge: "Research",
    icon: "LR",
    description: "Structured synthesis covering review scope, search method, inclusion criteria, thematic synthesis, and gaps.",
    titlePlaceholder: "Untitled literature review",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/literature-reviews",
    helpAnchor: "research-paper",
    starterBody: "<h2>Scope</h2><p>Define the question, discipline boundaries, and publication window.</p><h2>Method</h2><p>State databases searched, search terms, and inclusion/exclusion criteria.</p><h2>Synthesis</h2><p>Organize findings thematically or chronologically rather than listing abstracts.</p><h2>Gaps</h2><p>Identify under-examined areas, contradictions, and methodological weaknesses.</p><h2>References</h2><p>Attach all reviewed records via Studio → References.</p>",
    metadata: { abstract: "", scope: "", searchMethodology: "", inclusionCriteria: "", thematicSynthesis: "", researchGaps: "", limitations: "", conclusion: "" },
    fields: [
      { key: "abstract", label: "Abstract", placeholder: "Brief summary of review scope and findings", rows: 3 },
      { key: "scope", label: "Scope", placeholder: "Boundaries, topics, and date range", rows: 2 },
      { key: "searchMethodology", label: "Search method", placeholder: "Databases, queries, and screening process", rows: 3 },
      { key: "inclusionCriteria", label: "Inclusion / exclusion criteria", placeholder: "Rules for selecting sources", rows: 2 },
      { key: "thematicSynthesis", label: "Synthesis summary", placeholder: "Major themes and agreements", rows: 3 },
      { key: "researchGaps", label: "Research gaps", placeholder: "Open questions and missing evidence", rows: 2 }
    ]
  },
  {
    id: "review-article",
    contentType: "REVIEW_ARTICLE",
    group: "research",
    label: "Review article",
    badge: "Research",
    icon: "RA",
    description: "Broad critical overview synthesizing and evaluating the state of knowledge in a field.",
    titlePlaceholder: "Untitled review article",
    defaultSection: "RESEARCH_ANALYSIS",
    defaultFormat: "RESEARCH_REPORT",
    directoryHref: "/review-articles",
    helpAnchor: "research-paper",
    starterBody: "<h2>Scope</h2><p>Introduce the field or problem domain covered by this review.</p><h2>Synthesis</h2><p>Integrate core developments and foundational results.</p><h2>Critical evaluation</h2><p>Compare competing methods, findings, and open debates.</p><h2>Gaps and limitations</h2><p>Highlight unresolved challenges and limits of this review.</p><h2>References</h2><p>Attach cited bibliography entries.</p>",
    metadata: { abstract: "", scope: "", synthesis: "", comparison: "", evaluation: "", limitations: "", conclusion: "" },
    fields: [
      { key: "abstract", label: "Abstract", placeholder: "Summary of the field review", rows: 3 },
      { key: "scope", label: "Scope", placeholder: "Domain boundaries", rows: 2 },
      { key: "synthesis", label: "Synthesis", placeholder: "Key developments covered", rows: 3 },
      { key: "evaluation", label: "Critical evaluation", placeholder: "Assessment of evidence strength", rows: 3 },
      { key: "limitations", label: "Limitations", placeholder: "Selection and coverage limits", rows: 2 }
    ]
  }
];

function normalizeTemplate(template: DocumentTemplate): DocumentTemplate {
  const sections: TemplateSection[] = [];
  const guidance: TemplateGuidance[] = [];
  const headingMatches = [...template.starterBody.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi)];
  const initialParts: string[] = [];
  headingMatches.forEach((match, index) => {
    const level = Number(match[1]) as 2 | 3;
    const title = match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (!title) return;
    const id = `${template.id}-section-${index + 1}`;
    sections.push({ id, title, guidance: "", required: false, level });
    initialParts.push(`<h${level}>${title}</h${level}>`);

    const afterHeading = template.starterBody.slice(match.index! + match[0].length);
    const nextHeading = afterHeading.match(/<h[23][^>]*>/i);
    const segment = nextHeading ? afterHeading.slice(0, nextHeading.index) : afterHeading;
    const sectionGuidance = [...segment.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((paragraph) => paragraph[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");
    if (sectionGuidance) {
      guidance.push({ sectionId: id, text: sectionGuidance });
      const section = sections.find((item) => item.id === id);
      if (section) section.guidance = sectionGuidance;
    }
  });

  const metadata: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(template.metadata)) {
    if (typeof value === "string") {
      metadata[key] = key === "version" ? "" : value.trim();
    } else if (Array.isArray(value)) {
      metadata[key] = [];
    }
  }

  return {
    ...template,
    starterBody: initialParts.join(""),
    initialBody: initialParts.join(""),
    sections,
    guidance,
    templateVersion: 1,
    metadata
  };
}

export const DOCUMENT_TEMPLATES = RAW_DOCUMENT_TEMPLATES.map(normalizeTemplate);

export const EDITORIAL_TEMPLATES = DOCUMENT_TEMPLATES.filter((t) => t.group === "editorial");
export const RESEARCH_TEMPLATES = DOCUMENT_TEMPLATES.filter((t) => t.group === "research");

const articleTemplate = DOCUMENT_TEMPLATES.find((template) => template.id === "article");
export const BLANK_DOCUMENT_TEMPLATE: DocumentTemplate | undefined = articleTemplate
  ? {
      ...articleTemplate,
      id: "blank",
      label: "Blank document",
      description: "Start with a clear page and shape the structure as you write.",
      starterBody: "",
      initialBody: "",
      sections: [],
      guidance: []
    }
  : undefined;

export function getTemplateById(id: string | null | undefined): DocumentTemplate | undefined {
  if (!id) return undefined;
  if (id === "story") return DOCUMENT_TEMPLATES.find((t) => t.id === "article");
  if (id === "blank") return BLANK_DOCUMENT_TEMPLATE;
  return DOCUMENT_TEMPLATES.find((t) => t.id === id);
}

export function getTemplateByContentType(contentType: string | null | undefined): DocumentTemplate | undefined {
  if (!contentType) return undefined;
  const normalized = contentType.toUpperCase() === "STORY" ? "ARTICLE" : contentType.toUpperCase();
  return DOCUMENT_TEMPLATES.find((t) => t.contentType === normalized);
}

export function formatContentTypeLabel(contentType: string): string {
  const normalized = contentType.toUpperCase() === "STORY" ? "ARTICLE" : contentType.toUpperCase();
  const tpl = DOCUMENT_TEMPLATES.find((t) => t.contentType === normalized);
  if (tpl) return tpl.label;
  return normalized.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}
