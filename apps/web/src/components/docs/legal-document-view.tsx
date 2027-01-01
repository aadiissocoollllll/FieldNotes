import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/docs/legal-document-shell";
import { legalCorpus } from "@/config/legal-corpus";

export function LegalDocumentView({ slug }: { slug: string }) {
  const doc = legalCorpus[slug];
  if (!doc) notFound();
  return <LegalDocumentShell doc={doc} />;
}
