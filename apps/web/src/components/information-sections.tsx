import type { InformationPage } from "@/config/information-pages";

function InlineCodeText({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith("`") && part.endsWith("`")
      ? <code key={index}>{part.slice(1, -1)}</code>
      : part
  );
}

export function InformationSections({ sections }: { sections: InformationPage["sections"] }) {
  return (
    <div className="information-content">
      {sections.map((section, index) => {
        const numbered = /^\d+\./.test(section.title.trim());
        return (
          <section id={`section-${index + 1}`} className={numbered ? "information-section information-section-unindexed" : "information-section"} key={section.title}>
            {!numbered && <span className="information-index">{String(index + 1).padStart(2, "0")}</span>}
            <div className="information-section-copy">
            <h2>{section.title}</h2>
            <p><InlineCodeText text={section.body} /></p>
            {section.paragraphs?.map((paragraph, paragraphIndex) => (
              <p key={`${section.title}-${paragraphIndex}`}><InlineCodeText text={paragraph} /></p>
            ))}
            {section.code && (
              <div className="information-code-example" aria-label={`${section.codeLanguage ?? "text"} example`}>
                <span>{section.codeLanguage ?? "text"}</span>
                <pre><code>{section.code}</code></pre>
              </div>
            )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
