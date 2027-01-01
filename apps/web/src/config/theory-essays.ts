export type TheorySection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type TheoryEssay = {
  id: string;
  slug: string;
  index: string;
  number: string;
  title: string;
  subtitle: string;
  readingTime: string;
  thesis: string;
  paragraphs: string[];
  sections: TheorySection[];
};

export const theoryEssays: TheoryEssay[] = [
  {
    id: "separation-of-spheres",
    slug: "separation-of-spheres",
    index: "01",
    number: "01",
    title: "The Separation of Private Inquiry and Public Record",
    subtitle: "Why drafting tools and publishing tools must never collapse into one flat buffer.",
    readingTime: "6 min read",
    thesis: "Confidential investigation requires a structurally distinct environment from public publication—not merely a visibility toggle on the same database table.",
    paragraphs: [
      "Most modern publishing platforms treat privacy as a boolean flag attached to a blog post. When the same document model holds interview transcripts, speculative hypotheses, source URLs, and published prose, a single accidental click or permissive API query can leak material that was never meant for daylight.",
      "THANATOS models inquiry and publication as distinct spheres joined by explicit acts of translation. Private investigations hold raw sources, timelines, working notes, and hypotheses encrypted at rest and optionally encrypted on the author's device. A publication manuscript pulls in only the specific citations and public context an author deliberately selects.",
      "This architectural boundary serves both caution and courage: researchers can think freely and document uncertainty privately, while readers receive published work whose claims stand on visible, intentionally curated references."
    ],
    sections: [
      {
        id: "the-flat-buffer-failure",
        heading: "Why a Visibility Toggle Is Not an Architecture",
        paragraphs: [
          "Most modern publishing platforms treat privacy as a boolean flag attached to a blog post. When the same document model holds interview transcripts, speculative hypotheses, source URLs, and published prose, a single accidental click or permissive API query can leak material that was never meant for daylight.",
          "In real investigative and scholarly work, the distance between a raw lead and a defensible claim is measured in weeks of verification. A single database table with a `published` column creates false confidence while exposing unvetted material to indexing jobs, notification hooks, and search queries whenever a filter is omitted."
        ]
      },
      {
        id: "explicit-acts-of-translation",
        heading: "Explicit Acts of Translation Between Spheres",
        paragraphs: [
          "THANATOS models inquiry and publication as distinct spheres joined by explicit acts of translation. Private investigations hold raw sources, timelines, working notes, and hypotheses encrypted at rest, with optional device-side AES-256-GCM encryption for private notes so the server stores only ciphertext and nonce.",
          "Submitting a manuscript to a publication shares only the manuscript text and deliberately selected public references with authorized editors. Private source lists, unshared attachments, and internal investigation timelines never cross that boundary automatically."
        ]
      },
      {
        id: "caution-and-courage",
        heading: "Enabling Both Caution and Courage",
        paragraphs: [
          "This architectural boundary serves both caution and courage: researchers can think freely and document uncertainty privately, while readers receive published work whose claims stand on visible, intentionally curated references.",
          "Server-enforced authorization—never client-side hiding—ensures that private records stay isolated from public endpoints, feeds, RSS XML, sitemaps, and search metadata."
        ]
      }
    ]
  },
  {
    id: "process-over-post",
    slug: "process-over-post",
    index: "02",
    number: "02",
    title: "Reporting Is a Process, Not a Post",
    subtitle: "Preserving provenance across the full arc from first lead to lasting correction.",
    readingTime: "5 min read",
    thesis: "When platforms optimize purely for instantaneous posts, they erase the evidentiary scaffolding that makes serious work trustworthy.",
    paragraphs: [
      "Social feeds flatten a six-month technical investigation and a five-second reaction into identical visual cards. The reader has no immediate way to distinguish between an empirical dataset, a peer-facing working paper, an editorial essay, and an unverified opinion.",
      "By giving every document a formal content type—research paper, research note, white paper, technical report, policy brief, dataset, literature review, investigation, or story—and attaching structured metadata, bibliographies, and editorial review state, the interface itself communicates epistemic weight.",
      "Good knowledge infrastructure makes rigor legible without turning reading into bureaucracy."
    ],
    sections: [
      {
        id: "the-flattening-problem",
        heading: "The Flattening Problem in Modern Feeds",
        paragraphs: [
          "Social feeds flatten a six-month technical investigation and a five-second reaction into identical visual cards. The reader has no immediate way to distinguish between an empirical dataset, a peer-facing working paper, an editorial essay, and an unverified opinion.",
          "When format disappears, attention shifts toward rhetorical confidence rather than evidentiary support. Careful work looks indistinguishable from rushed commentary."
        ]
      },
      {
        id: "typed-epistemic-records",
        heading: "Typed Documents Communicate Epistemic Weight",
        paragraphs: [
          "By giving every document a formal content type—research paper, research note, white paper, technical report, policy brief, case study, dataset, literature review, investigation, or story—and attaching structured metadata, bibliographies, and editorial review state, the interface itself communicates epistemic weight.",
          "Readers can inspect methodology, limitations, coverage, licensing, and bibliography directly alongside the prose instead of hunting through broken links."
        ]
      },
      {
        id: "rigor-without-bureaucracy",
        heading: "Legible Rigor Without Bureaucracy",
        paragraphs: [
          "Good knowledge infrastructure makes rigor legible without turning reading into bureaucracy. Structured templates in Studio help authors capture essential provenance as part of drafting, while reading views present it calmly through restrained typography and collapsible context."
        ]
      }
    ]
  },
  {
    id: "visible-corrections",
    slug: "visible-corrections",
    index: "03",
    number: "03",
    title: "Corrections as Permanent Architecture",
    subtitle: "Why honest institutions keep revision histories visible instead of rewriting history silently.",
    readingTime: "5 min read",
    thesis: "Credibility does not come from claiming infallibility; it comes from leaving an inspectable record of how an institution learns it was wrong.",
    paragraphs: [
      "On the live web, silent edits are the default. A paragraph changes, a date shifts, a headline softens, and the prior assertion disappears without trace. Readers who cite the original work later appear mistaken or dishonest.",
      "In THANATOS, updating a published document preserves a version snapshot, and formal corrections—typographical, factual, clarification, updated information, or retraction—attach visibly above the article body with timestamps and plain-language explanations.",
      "Permanent correction notices reward intellectual honesty and give future readers, archivists, and researchers a reliable chain of custody."
    ],
    sections: [
      {
        id: "cost-of-silent-edits",
        heading: "The Silent Edit Epidemic",
        paragraphs: [
          "On the live web, silent edits are the default. A paragraph changes, a date shifts, a headline softens, and the prior assertion disappears without trace. Readers who cite the original work later appear mistaken or dishonest.",
          "Silent revision optimizes for short-term embarrassment avoidance at the expense of long-term institutional memory."
        ]
      },
      {
        id: "structured-correction-records",
        heading: "Version Snapshots and Formal Correction Notices",
        paragraphs: [
          "In THANATOS, updating a published document preserves a version snapshot, and formal corrections—typographical, factual, clarification, updated information, or retraction—attach visibly above the article body with timestamps and plain-language explanations.",
          "Because corrections sit directly in the reading path rather than buried in a footer changelog, every future reader immediately understands what changed and when."
        ]
      },
      {
        id: "trust-through-auditability",
        heading: "Auditability Outperforms Claims of Infallibility",
        paragraphs: [
          "Permanent correction notices reward intellectual honesty and give future readers, archivists, and researchers a reliable chain of custody."
        ]
      }
    ]
  },
  {
    id: "independent-publications",
    slug: "independent-publications",
    index: "04",
    number: "04",
    title: "Publications Without Platform Capture",
    subtitle: "Balancing independent editorial identity against shared discovery infrastructure.",
    readingTime: "5 min read",
    thesis: "A document should belong to its author and its editorial context—not vanish into an opaque algorithmic stream.",
    paragraphs: [
      "Centralized platforms frequently absorb publication identities until readers can no longer tell which newsroom, lab, or independent editor vetted a piece. Conversely, completely isolated self-hosted blogs struggle to share citations, search, or follow graphs.",
      "THANATOS enforces a clear Publication-vs-Document distinction. Each publication operates its own masthead, editorial policy statement, contributor role matrix, submission desk, and RSS feed, while every document retains its individual authorship and permanent citation URL."
    ],
    sections: [
      {
        id: "masthead-erosion",
        heading: "Preventing Masthead Erosion",
        paragraphs: [
          "Centralized platforms frequently absorb publication identities until readers can no longer tell which newsroom, lab, or independent editor vetted a piece. Conversely, completely isolated self-hosted blogs struggle to share citations, search, or follow graphs."
        ]
      },
      {
        id: "publication-vs-document",
        heading: "The Publication-vs-Document Boundary",
        paragraphs: [
          "THANATOS enforces a clear Publication-vs-Document distinction. Each publication operates its own masthead, editorial policy statement, contributor role matrix (Owner, Editor, Contributor, Reader), submission desk, and RSS feed, while every document retains its individual authorship and permanent citation URL.",
          "Publishing under a publication requires explicit editorial approval via the Editorial Desk queue, ensuring that no author can silently bypass review."
        ]
      },
      {
        id: "portability-and-rss",
        heading: "Open Portability Through Standards",
        paragraphs: [
          "Per-publication RSS XML feeds, structured BibTeX/RIS/APA citation export, and full account data exports prevent lock-in so independent groups always remain stewards of their own archive."
        ]
      }
    ]
  },
  {
    id: "transparent-discovery",
    slug: "transparent-discovery",
    index: "05",
    number: "05",
    title: "Calm Discovery & Legible Ranking",
    subtitle: "Replacing manipulative engagement traps with transparent, inspectable signals.",
    readingTime: "4 min read",
    thesis: "Readers deserve to know why a document sits in front of them—and the power to inspect chronological records without algorithmic interference.",
    paragraphs: [
      "Black-box recommendation engines reward outrage and novelty over accuracy and depth. THANATOS pairs curated discovery tabs (For you, Following, Latest, Research, Editorial) with lightweight 'Why am I seeing this?' disclosures explaining the exact follow or recency signal behind an item.",
      "No dark patterns, no manufactured urgency, no fake follower counts: every metric displayed on a profile, publication, or card reflects real records stored in the database."
    ],
    sections: [
      {
        id: "beyond-outrage-loops",
        heading: "Beyond Engagement-Maximizing Feeds",
        paragraphs: [
          "Black-box recommendation engines reward outrage and novelty over accuracy and depth. Serious readers who want to track a discipline or research group need predictability, filters, and chronology—not dopamine loops."
        ]
      },
      {
        id: "legible-ranking-signals",
        heading: "Multi-Signal Tabs With Honest Explanations",
        paragraphs: [
          "THANATOS pairs curated discovery tabs (For you, Following, Latest, Research, Editorial) with lightweight 'Why am I seeing this?' disclosures explaining the exact follow or recency signal behind an item, alongside persistent topic, publication, section, and date filters.",
          "No dark patterns, no manufactured urgency, and no fabricated counts: every metric displayed on a profile, publication, or card reflects real records stored in the database."
        ]
      }
    ]
  },
  {
    id: "long-term-legibility",
    slug: "long-term-legibility",
    index: "06",
    number: "06",
    title: "Typography as an Epistemic Instrument",
    subtitle: "Editorial serif, operational sans, and technical mono working as a single disciplined grammar.",
    readingTime: "4 min read",
    thesis: "Clear visual hierarchy reduces cognitive friction so readers can evaluate arguments instead of decoding UI clutter.",
    paragraphs: [
      "THANATOS assigns each type voice a single responsibility: Source Serif 4 carries headlines and sustained reading at a 68ch measure; Inter handles workspace controls, navigation, and dense forms; IBM Plex Mono labels eyebrows, timestamps, figure plates, citation keys, and status indicators.",
      "Combined with hairline rules, flat architectural surfaces, 2px maximum radii, and audited light/dark contrast, the interface recedes behind the evidence."
    ],
    sections: [
      {
        id: "three-voices",
        heading: "Three Voices, One Grammar",
        paragraphs: [
          "THANATOS assigns each type voice a single responsibility: Source Serif 4 carries headlines and sustained reading at a 68ch measure; Inter handles workspace controls, navigation, and dense forms; IBM Plex Mono labels eyebrows, timestamps, figure plates, citation keys, and status indicators."
        ]
      },
      {
        id: "architectural-restraint",
        heading: "Flat Architectural Surfaces and Dual-Theme Contrast",
        paragraphs: [
          "Combined with hairline rules, flat architectural surfaces, 2px maximum radii, and audited light and dark theme tokens, the interface recedes behind the evidence. Reduced-motion preferences, keyboard navigation, and visible focus rings keep the platform usable across assistive technologies."
        ]
      }
    ]
  }
];
