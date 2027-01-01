import { redirect } from "next/navigation";

export default async function PublicationArticleRedirect({
  params
}: {
  params: Promise<{ slug: string; articleSlug: string }>;
}) {
  const { slug, articleSlug } = await params;
  redirect(`/article/${encodeURIComponent(slug)}/${encodeURIComponent(articleSlug)}`);
}
