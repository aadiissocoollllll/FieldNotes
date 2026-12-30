import { DirectContentPage } from "@/app/content/[slug]/page";

export default async function ArticleSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  return <DirectContentPage params={params} />;
}
