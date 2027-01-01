import type { Metadata } from "next";
import Link from "next/link";
import { TopicsDirectory } from "@/components/topics-directory";
import { EditorialHero, SectionBlock } from "@/components/public";

export const metadata: Metadata = {
  title: "Topics",
  description: "Explore subjects attached to published THANATOS reporting and research."
};

export default function TopicsPage() {
  return (
    <main className="public-page">
      <EditorialHero
        eyebrow="EXPLORE BY SUBJECT"
        title={<>Questions worth <em>following.</em></>}
        lead="Topics are attached deliberately to individual published documents by their authors and editors. Choose a subject below to inspect the reporting, analysis, and research actually filed under it."
        actions={
          <>
            <Link href="/discover" className="tn-btn tn-btn-primary">Browse all filters ↗</Link>
            <Link href="/sections" className="tn-btn">Editorial sections</Link>
          </>
        }
      />

      <SectionBlock eyebrow="TOPIC DIRECTORY" title="Published subjects." tone="subtle">
        <TopicsDirectory />
      </SectionBlock>

      <SectionBlock eyebrow="HOW TOPICS WORK" title="Curated by authorship, not automated tags.">
        <div className="tn-prose-columns">
          <p>Topics reflect explicit taxonomy attached during authoring or editorial review. Selecting a topic opens its dedicated feed alongside follow controls so new published work appears in your personal reading list.</p>
          <p>Private drafts and unsubmitted investigations never contribute counts or entries to public topic directories.</p>
        </div>
      </SectionBlock>
    </main>
  );
}
