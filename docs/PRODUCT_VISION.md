# Product Vision

THANATOS is a research, editorial and knowledge-publishing platform organized around the full lifecycle: investigate, collect, organize, analyze, write, review, publish, discuss, preserve and discover.

## Mission

Make careful research easier to do, easier to review, and easier to find. THANATOS is intended to give independent researchers, writers, editors, and research communities a coherent place to move from a question to a well-sourced public work without confusing private working material with published knowledge.

The mission is not a claim that the platform has validated every research method or guarantees truth. Evidence, interpretation, uncertainty, correction, and accountability belong in the work and in the editorial process—not in marketing promises.

## Product principles

1. **Evidence before polish.** Preserve citations, source context, revision history, and the distinction between observation and interpretation.
2. **Private by default for working material.** Investigations, notes, and source records are not public merely because an author publishes a separate article.
3. **A visible path to publication.** Explain what is draft, submitted, under review, published, corrected, or withdrawn. Do not imply that a workflow surface is an independent quality certification.
4. **Attribution and correction.** Make authorship, citations, conflicts, editorial review, corrections, and retractions part of a trustworthy publishing practice.
5. **Useful discovery, not engagement at any cost.** Help readers find relevant work while respecting author context and avoiding claims that popularity is quality.
6. **Accessibility and clarity.** Prefer readable typography, keyboard-operable controls, responsive layouts, descriptive language, and low-friction paths to help.
7. **Privacy with honest boundaries.** State what the application stores and who can access it. Encryption at rest does not mean end-to-end confidentiality.
8. **Operational honesty.** Distinguish shipped code from tested behavior, provider configuration, staffed service, legal review, and production deployment.

## Research lifecycle

- **Frame:** define a question, scope, and intended audience.
- **Investigate:** collect and organize notes, documents, datasets, and sources in private workspaces.
- **Assess:** record provenance, evaluate competing explanations, check citations, and note uncertainty and limitations.
- **Write:** compose a white paper, research paper, literature review, case study, brief, report, dataset record, or other supported document type.
- **Review:** submit work to an editorial workflow; review and publication remain human responsibilities.
- **Publish:** make an intentionally selected work public without silently publishing its private investigation materials.
- **Maintain:** preserve revisions and make corrections or withdrawal visible where the implemented workflow supports them.
- **Discover:** help readers navigate by topic, author, publication, and document type.

These stages describe the product direction and information architecture. They are not a promise that every stage currently has complete persistence, moderation, export, or end-to-end test coverage.

## Learning from excellent research platforms

The design bar is informed by durable scholarly practices: transparent provenance, stable references, citation quality, clear document types, version history, editorial independence, accessible abstracts, explicit methods and limitations, and correction pathways. THANATOS should adopt these as product behaviors only when the implementation supports them; it should not imply affiliation, endorsement, indexing, peer review, or interoperability with external scholarly services unless those integrations are actually verified.

Useful product-quality measures include citation completeness, successful source-to-claim navigation, author control over private/public boundaries, correction discoverability, accessible completion of core workflows, and time from a reader's research question to a relevant source. These are measurement goals, not existing benchmark results.

Private investigations are distinct from public publications. The platform does not make private sources, notes or documents public as an unintended consequence of publication.

The current product foundation includes a Next.js web application, Express API, Prisma/PostgreSQL persistence, Redis/BullMQ infrastructure and a separate worker. Public editorial and research discovery, publication review, private investigations, direct messaging, typed research collections, and support tickets are implemented to varying degrees and must be treated according to the current audit. Support email and persistent worker deployment are not verified.

## What THANATOS is not claiming

- Not every listed research artifact or workflow is fully database-verified or production-ready.
- Editorial review is not automatically equivalent to formal peer review, institutional approval, or scientific consensus.
- A citation tool does not guarantee a correct citation or validate a source.
- Search and recommendation surfaces do not establish factual reliability.
- Support ticket storage does not imply an actively staffed support desk or successful email delivery.
- Draft legal and governance pages do not establish legal advice, compliance certification, or an adopted policy.
