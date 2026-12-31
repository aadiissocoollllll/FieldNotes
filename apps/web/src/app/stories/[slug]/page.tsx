import { DirectContentPage } from "@/app/content/[slug]/page";

export { generateMetadata } from "@/app/content/[slug]/page";

export default async function StorySlugPage({ params }: { params: Promise<{ slug: string }> }) {
  return <DirectContentPage params={params} />;
}
