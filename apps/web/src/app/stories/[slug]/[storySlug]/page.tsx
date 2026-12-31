import PublicArticlePage, { generateMetadata as generateArticleMetadata } from "@/app/article/[publicationSlug]/[articleSlug]/page";

type StoryParams = { slug: string; storySlug: string };

export async function generateMetadata({ params }: { params: Promise<StoryParams> }) {
  const { slug, storySlug } = await params;
  return generateArticleMetadata({
    params: Promise.resolve({ publicationSlug: slug, articleSlug: storySlug })
  });
}

export default async function PublishedStoryPage({ params }: { params: Promise<StoryParams> }) {
  const { slug, storySlug } = await params;
  return (
    <PublicArticlePage
      params={Promise.resolve({ publicationSlug: slug, articleSlug: storySlug })}
    />
  );
}
