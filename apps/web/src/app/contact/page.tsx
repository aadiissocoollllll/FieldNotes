import type { Metadata } from "next";
import Link from "next/link";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Contact",
  description: "Seven contact categories for THANATOS. Verified external inboxes will be published once operator details are confirmed."
};

const CATEGORIES = [
  { index: "01", title: "Account & sign-in support", description: "Verification links, password recovery, OAuth linking, and session management inquiries.", href: "/support/new", cta: "Open ticket" },
  { index: "02", title: "Technical & editor issues", description: "Bug reports, draft save errors, media upload problems, or rendering issues—include route and steps to reproduce.", href: "/support/new", cta: "Report issue" },
  { index: "03", title: "Editorial & publications", description: "Editorial decisions, factual disputes, or corrections should be directed to the responsible author or publication masthead.", href: "/publications", cta: "Find publication" },
  { index: "04", title: "Privacy & data rights", description: "Data exports, deletion requests, visibility controls, or privacy questions. Do not include sensitive source identities.", href: "/settings/privacy", cta: "Privacy settings" },
  { index: "05", title: "Security disclosure", description: "Report vulnerabilities responsibly without accessing other users' data. Dedicated PGP key and inbox pending operator confirmation.", href: "/legal/security", cta: "Security notes" },
  { index: "06", title: "Copyright & attribution", description: "Attribution concerns and future formal takedown requests once designated agent details are verified.", href: "/legal/copyright", cta: "Copyright policy" },
  { index: "07", title: "Accessibility feedback", description: "Share the route, task attempted, input method, and assistive technology involved so barriers can be reproduced and fixed.", href: "/support/new", cta: "Submit feedback" }
];

export default function ContactPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="CONTACT"
        title={<>Use the right <em>channel.</em></>}
        lead="Signed-in users can record private support tickets with tracked references and status. Verified contact channels will be published once operator details are confirmed."
        actions={
          <>
            <Link className="tn-btn tn-btn-primary" href="/support/new">Open a support request ↗</Link>
            <Link className="tn-btn" href="/docs/troubleshooting">Troubleshooting matrix</Link>
          </>
        }
      />

      <SectionBlock eyebrow="SEVEN CATEGORIES" title="Routing inquiries accurately." tone="subtle">
        <FeatureGrid columns={3}>
          {CATEGORIES.map((cat) => (
            <CapabilityCard key={cat.index} index={cat.index} title={cat.title} description={cat.description} href={cat.href} cta={cat.cta} />
          ))}
        </FeatureGrid>
        <div className="tn-callout" style={{ marginTop: "2rem" }}>
          <strong>Pending operator confirmation</strong>
          <p>Verified contact channels will be published once operator details are confirmed. Submitting a ticket inside the application records it in your account; email delivery depends on operator SMTP configuration and carries no implied response-time SLA.</p>
        </div>
      </SectionBlock>
    </main>
  );
}
