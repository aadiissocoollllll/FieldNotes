import type { Metadata } from "next";
import { DirectContentPage } from "@/app/content/[slug]/page";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug.replaceAll("-", " "),
    description: "Published document on THANATOS."
  };
}

export default async function ArticleSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  return <DirectContentPage params={params} />;
}
