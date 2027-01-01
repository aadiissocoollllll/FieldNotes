import type { Metadata } from "next";
import Link from "next/link";
import { CapabilityCard, EditorialHero, FeatureGrid, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Authors",
  description: "Public attribution, author profiles, following, and direct messaging on THANATOS."
};

export default function AuthorsPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="PEOPLE / PUBLIC ATTRIBUTION"
        title={<>Follow the people <em>behind the work.</em></>}
        lead="Every published document carries a clear author byline linked to a public profile. No invented author records or placeholder bios are displayed here—search surfaces only accounts that have opted into public visibility."
        actions={
          <>
            <Link className="tn-btn tn-btn-primary" href="/search?type=authors">Search authors ↗</Link>
            <Link className="tn-btn" href="/discover">Browse public record</Link>
          </>
        }
      />

      <SectionBlock eyebrow="PROFILE CAPABILITIES" title="Accountable bylines, real controls." tone="subtle">
        <FeatureGrid columns={3}>
          <CapabilityCard
            index="01 / ATTRIBUTION"
            title="Public profiles & work"
            description="Profiles at /authors/[username] organize published documents, research formats, affiliated publications, and real follower counts."
            href="/search?type=authors"
            cta="Search profiles"
          />
          <CapabilityCard
            index="02 / NETWORK"
            title="Follow into your feed"
            description="Signed-in readers follow authors directly from their profile header to receive new published work inside /following."
            href="/following"
            cta="Open reading feed"
          />
          <CapabilityCard
            index="03 / DIRECT"
            title="Private author messaging"
            description="Start a persisted one-to-one thread from any profile's Message action without exposing email addresses."
            href="/messages"
            cta="Open inbox"
          />
        </FeatureGrid>
      </SectionBlock>

      <SectionBlock eyebrow="PRIVACY CONTROLS" title="Authors control their own visibility.">
        <div className="tn-prose-columns">
          <p>Account holders manage profile visibility (<code>PUBLIC</code>, <code>UNLISTED</code>, or <code>PRIVATE</code>), email exposure, search engine indexing, and public author attribution from Privacy Settings.</p>
          <p>Changing an account&apos;s visibility restricts future profile discovery without exposing confidential investigation memberships or private research records.</p>
        </div>
        <div className="tn-editorial-hero-actions">
          <Link href="/settings/privacy" className="tn-btn tn-btn-sm">Manage privacy settings ↗</Link>
          <Link href="/publications" className="tn-btn tn-btn-sm">Browse publications</Link>
        </div>
      </SectionBlock>
    </main>
  );
}
