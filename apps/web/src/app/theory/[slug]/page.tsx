import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsShell } from "@/components/docs-shell";
import { theoryEssays, type TheoryEssay, type TheorySection } from "@/config/theory-essays";

export function generateStaticParams(): { slug: string }[] {
  return theoryEssays.map((essay: TheoryEssay) => ({ slug: essay.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const essay = theoryEssays.find((entry: TheoryEssay) => entry.slug === slug);
  if (!essay) return {};
  return {
    title: `${essay.title} — Theory`,
    description: essay.subtitle
  };
}

export default async function TheoryEssayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = theoryEssays.findIndex((entry: TheoryEssay) => entry.slug === slug);
  if (index === -1) notFound();
  const essay: TheoryEssay = theoryEssays[index];
  const totalEssays = String(theoryEssays.length).padStart(2, "0");
  const prevEssay = index > 0 ? theoryEssays[index - 1] : undefined;
  const nextEssay = index < theoryEssays.length - 1 ? theoryEssays[index + 1] : undefined;

  return (
    <DocsShell
      eyebrow={`THEORY / ESSAY ${essay.number}`}
      title={essay.title}
      lede={essay.subtitle}
      breadcrumbs={[
        { label: "THANATOS", href: "/" },
        { label: "Theory", href: "/theory" },
        { label: essay.title }
      ]}
      toc={essay.sections.map((section: TheorySection) => ({ id: section.id, label: section.heading }))}
      meta={[
        { label: "Essay", value: `${essay.number} of ${totalEssays}` },
        { label: "Length", value: essay.readingTime },
        { label: "Series", value: "Knowledge Infrastructure" }
      ]}
      prev={prevEssay ? { label: prevEssay.title, href: `/theory/${prevEssay.slug}` } : { label: "All theory essays", href: "/theory" }}
      next={nextEssay ? { label: nextEssay.title, href: `/theory/${nextEssay.slug}` } : { label: "Editorial standards", href: "/editorial-standards" }}
    >
      <div className="t-doc-sections">
        <blockquote className="theory-essay-thesis">{essay.thesis}</blockquote>
        {essay.sections.map((section: TheorySection, sIdx: number) => (
          <section className="t-doc-section" id={section.id} key={section.id}>
            <span className="t-doc-section-index">{String(sIdx + 1).padStart(2, "0")}</span>
            <div>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph: string, pIdx: number) => (
                <p key={pIdx} style={{ fontFamily: "var(--font-editorial-body)", fontSize: "1.0625rem", lineHeight: 1.78 }}>
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </DocsShell>
  );
}
