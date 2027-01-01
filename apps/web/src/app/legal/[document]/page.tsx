import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocumentShell } from "@/components/docs/legal-document-shell";
import { legalCorpus, legalCorpusList } from "@/config/legal-corpus";

export function generateStaticParams() {
  return legalCorpusList.map((doc) => ({ document: doc.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ document: string }> }): Promise<Metadata> {
  const { document } = await params;
  const doc = legalCorpus[document];
  return doc
    ? { title: doc.title, description: doc.summary, robots: { index: false, follow: true } }
    : {};
}

export default async function LegalDocumentPage({ params }: { params: Promise<{ document: string }> }) {
  const { document } = await params;
  const doc = legalCorpus[document];
  if (!doc) notFound();
  return <LegalDocumentShell doc={doc} />;
}
