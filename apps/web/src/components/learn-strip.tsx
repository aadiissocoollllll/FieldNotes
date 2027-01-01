import Link from "next/link";
import { CapabilityCard, FeatureGrid } from "@/components/public";

const HANDBOOK_CARDS = [
  {
    index: "01 / ONBOARDING",
    icon: "01",
    title: "Getting started",
    description: "Ten concrete steps from account verification and private investigation setup to your first published record.",
    href: "/docs/getting-started",
    cta: "Open 10-step guide"
  },
  {
    index: "02 / HANDBOOK",
    icon: "02",
    title: "User tutorials",
    description: "Seventeen chapters covering navigation, sources, citations, typed templates, editorial review, messaging, and exports.",
    href: "/docs/tutorials",
    cta: "Read 17 chapters"
  },
  {
    index: "03 / WORKFLOW",
    icon: "03",
    title: "Publishing guide",
    description: "Nine lifecycle stages, seven per-format workflows, and worked examples for research notes and editorial articles.",
    href: "/docs/tutorials/publishing",
    cta: "See publishing stages"
  },
  {
    index: "04 / SECURITY",
    icon: "04",
    title: "Account & security",
    description: "Ten account operations including verification, OAuth linking, session revocation, privacy settings, and deletion requests.",
    href: "/docs/account",
    cta: "Review operations"
  },
  {
    index: "05 / SUPPORT",
    icon: "05",
    title: "Troubleshooting",
    description: "Structured symptom, cause, and resolution guidance for sign-in, editor saves, publishing conflicts, and discovery.",
    href: "/docs/troubleshooting",
    cta: "Diagnose issues"
  },
  {
    index: "06 / REFERENCE",
    icon: "06",
    title: "Documentation index",
    description: "Complete entry point to manuals, API contracts, editorial standards, foundational essays, and draft legal notices.",
    href: "/docs",
    cta: "Browse all docs"
  }
];

const PLATFORM_LINKS = [
  { label: "Platform overview", href: "/overview" },
  { label: "Features", href: "/features" },
  { label: "Research", href: "/research" },
  { label: "Editorial", href: "/editorial" },
  { label: "Publications", href: "/publications" }
];

export function LearnStrip() {
  return (
    <section className="tn-learn-section" aria-labelledby="learn-thanatos-heading">
      <div className="tn-section-inner">
        <div className="tn-section-head">
          <div>
            <span className="tn-eyebrow">Learn THANATOS</span>
            <h2 id="learn-thanatos-heading">A handbook for the <em>whole process.</em></h2>
          </div>
          <p className="tn-section-lead">
            Every workflow on THANATOS—from gathering confidential sources and choosing a structured template to navigating editorial review and managing account security—is documented against live application behavior.
          </p>
        </div>

        <FeatureGrid columns={3}>
          {HANDBOOK_CARDS.map((card) => (
            <CapabilityCard
              key={card.href}
              index={card.index}
              icon={card.icon}
              title={card.title}
              description={card.description}
              href={card.href}
              cta={card.cta}
            />
          ))}
        </FeatureGrid>

        <div className="tn-explore-strip">
          <div>
            <span className="tn-eyebrow">Explore the platform</span>
            <div className="tn-explore-links" style={{ marginTop: "0.75rem" }}>
              {PLATFORM_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="tn-btn tn-btn-sm">
                  {item.label} <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/signin?create=1" className="tn-btn tn-btn-primary">
            Start your THANATOS <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
