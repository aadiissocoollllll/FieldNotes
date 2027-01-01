"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { articleHref, type LinkableArticle } from "@/lib/links";
import { buildApaCitation, buildBibtexCitation, buildRisCitation, recordReadingHistory } from "@/lib/reading-list";

type TocEntry = { id: string; text: string; level: number };

export function ArticleHistoryTracker({
  id,
  title,
  href,
  authorName,
  publicationName
}: {
  id: string;
  title: string;
  href: string;
  authorName: string;
  publicationName?: string;
}) {
  useEffect(() => {
    recordReadingHistory({ id, title, href, authorName, publicationName });
  }, [id, title, href, authorName, publicationName]);
  return null;
}

export function ArticleTableOfContents({ selector = ".article-body" }: { selector?: string }) {
  const [entries, setEntries] = useState<TocEntry[]>([]);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const container = document.querySelector(selector);
    if (!container) return;
    const headings = Array.from(container.querySelectorAll("h2, h3"));
    if (headings.length < 2) {
      setEntries([]);
      return;
    }
    const items: TocEntry[] = headings.map((heading, idx) => {
      if (!heading.id) {
        const slug = (heading.textContent || `section-${idx + 1}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        heading.id = slug || `section-${idx + 1}`;
      }
      return {
        id: heading.id,
        text: heading.textContent?.trim() || `Section ${idx + 1}`,
        level: heading.tagName === "H3" ? 3 : 2
      };
    });
    setEntries(items);

    const observer = new IntersectionObserver(
      (obsEntries) => {
        const visible = obsEntries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-15% 0% -70% 0%" }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [selector]);

  if (entries.length < 2) return null;

  return (
    <div className="article-toc" aria-label="On this page">
      <h3>Contents</h3>
      <nav>
        {entries.map((entry) => (
          <a
            key={entry.id}
            href={`#${entry.id}`}
            data-level={entry.level}
            className={activeId === entry.id ? "active" : ""}
          >
            {entry.text}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function CitationExportButton({
  title,
  authorName,
  publicationName,
  publishedAt
}: {
  title: string;
  authorName: string;
  publicationName?: string;
  publishedAt: string;
}) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<"bibtex" | "ris" | "apa">("bibtex");
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [open]);

  const url = typeof window !== "undefined" ? window.location.href : "";
  const citation = format === "bibtex"
    ? buildBibtexCitation({ title, authorName, publicationName, publishedAt, url })
    : format === "ris"
      ? buildRisCitation({ title, authorName, publicationName, publishedAt, url })
      : buildApaCitation({ title, authorName, publicationName, publishedAt, url });

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="article-cite-box" ref={wrapRef}>
      <button type="button" className="reader-action-button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        Cite
      </button>
      {open && (
        <div className="article-cite-popover" role="dialog" aria-label="Export citation">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: "0.85rem" }}>Cite this document</strong>
            <button type="button" className="tn-btn tn-btn-ghost tn-btn-sm" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div className="article-cite-tabs" role="tablist">
            {(["bibtex", "ris", "apa"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                role="tab"
                aria-selected={format === fmt}
                className={format === fmt ? "active" : ""}
                onClick={() => setFormat(fmt)}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
          <pre className="article-cite-code">{citation}</pre>
          <button type="button" className="tn-btn tn-btn-primary tn-btn-sm" onClick={() => void copy()}>
            {copied ? "Copied citation" : `Copy ${format.toUpperCase()}`}
          </button>
        </div>
      )}
    </div>
  );
}

export function ArticleKeyboardNav({
  prevHref,
  nextHref
}: {
  prevHref?: string;
  nextHref?: string;
}) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (target?.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "j" && nextHref) router.push(nextHref);
      if (event.key === "k" && prevHref) router.push(prevHref);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevHref, nextHref, router]);
  return null;
}

export function ArticleRelatedStrip({
  prevArticle,
  nextArticle,
  relatedArticles
}: {
  prevArticle?: (LinkableArticle & { title: string }) | null;
  nextArticle?: (LinkableArticle & { title: string }) | null;
  relatedArticles?: (LinkableArticle & { id: string; title: string; publishedAt: string; author: { name: string }; publication: { name: string; slug: string } | null })[];
}) {
  const prevHref = prevArticle ? articleHref(prevArticle) : undefined;
  const nextHref = nextArticle ? articleHref(nextArticle) : undefined;

  return (
    <>
      <ArticleKeyboardNav prevHref={prevHref} nextHref={nextHref} />
      {(prevArticle || nextArticle) && (
        <nav className="article-prev-next" aria-label="Adjacent documents">
          {prevArticle && (
            <Link href={articleHref(prevArticle)}>
              <span>← Previous</span>
              <strong>{prevArticle.title}</strong>
            </Link>
          )}
          {nextArticle && (
            <Link href={articleHref(nextArticle)} className="next-link">
              <span>Next →</span>
              <strong>{nextArticle.title}</strong>
            </Link>
          )}
        </nav>
      )}
      {relatedArticles && relatedArticles.length > 0 && (
        <section className="article-related" aria-label="Related reading">
          <span className="tn-eyebrow">Continue Reading</span>
          <h2>Related documents</h2>
          <div className="article-related-grid">
            {relatedArticles.map((item) => (
              <Link key={item.id} href={articleHref(item)} className="article-related-card">
                <span>{item.contentType?.replaceAll("_", " ") || "Article"}{item.publication ? ` · ${item.publication.name}` : ""}</span>
                <strong>{item.title}</strong>
                <small>{item.author.name} · {new Date(item.publishedAt).toLocaleDateString()}</small>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="article-kbd-hint" aria-hidden="true">
        <span><kbd>j</kbd> Next</span>
        <span><kbd>k</kbd> Previous</span>
        <span><kbd>⌘K</kbd> Command palette</span>
        <span><kbd>Esc</kbd> Close overlays</span>
      </div>
    </>
  );
}
