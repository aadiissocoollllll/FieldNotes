import type { Metadata } from "next";
import Link from "next/link";
import { editorialSections } from "@/config/editorial-sections";

export const metadata: Metadata = {
  title: "Disciplines",
  description: "Browse published reporting, analysis, and scholarly research across THANATOS editorial disciplines."
};

export default function DisciplinesPage() {
  return (
    <div className="disciplines-page">
      <header className="disciplines-header">
        <span className="eyebrow"><span className="eyebrow-line" /> EXPLORE THE THANATOS LIBRARY</span>
        <h1>Follow knowledge<br /><em>across disciplines.</em></h1>
        <p>Move between reporting, research, ideas, and practice. Each discipline opens a public record of work currently published in THANATOS.</p>
      </header>
      <nav className="discipline-directory" aria-label="Editorial disciplines">
        {editorialSections.map((section, index) => (
          <Link href={`/sections/${section.slug}`} key={section.value} className="discipline-row">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            <b aria-hidden="true">↗</b>
          </Link>
        ))}
      </nav>
    </div>
  );
}
