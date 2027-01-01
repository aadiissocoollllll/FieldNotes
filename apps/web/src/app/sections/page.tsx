import type { Metadata } from "next";
import Link from "next/link";
import { SectionDirectory } from "@/components/section-directory";
import { EditorialHero, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Editorial sections",
  description: "Browse published reporting and research organized by editorial section."
};

export default function SectionsPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="THE PUBLIC RECORD"
        title={<>Reporting, in <em>its proper place.</em></>}
        lead="Every published document belongs to a defined editorial section. These archives draw directly from the same verified publication record while preserving distinctions between reporting, research, and analysis."
        actions={
          <>
            <Link href="/topics" className="tn-btn tn-btn-primary">Browse topics ↗</Link>
            <Link href="/research" className="tn-btn">Research hub</Link>
          </>
        }
      />

      <SectionBlock eyebrow="SECTION ARCHIVES" title="Browse by desk." tone="subtle">
        <SectionDirectory />
      </SectionBlock>
    </main>
  );
}
