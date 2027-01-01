import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { serverApiBase } from "@/lib/server-config";
import { PublicationMasthead, type PublicationDetailData } from "@/components/profiles";

const getPublication = cache(async (slug: string): Promise<PublicationDetailData> => {
  const response = await fetch(`${serverApiBase}/public/publications/${encodeURIComponent(slug)}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`Publication request failed (${response.status})`);
  const data = await response.json() as { publication: PublicationDetailData };
  return data.publication;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const publication = await getPublication(slug);
    return {
      title: publication.name,
      description: publication.description || `Independent publication ${publication.name} on THANATOS.`
    };
  } catch {
    return { title: "Publication" };
  }
}

export default async function PublicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publication = await getPublication(slug);
  return <PublicationMasthead publication={publication} />;
}
