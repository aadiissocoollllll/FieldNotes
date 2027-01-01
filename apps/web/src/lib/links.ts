/**
 * Canonical URL builders for THANATOS entities.
 * Always use these helpers instead of string-interpolating routes.
 */

export type LinkableArticle = {
  slug: string;
  contentType?: string | null;
  publication?: { slug: string } | null;
};

export function articleHref(article: LinkableArticle): string {
  const pubSlug = article.publication?.slug;
  if (article.contentType === "STORY") {
    return pubSlug ? `/stories/${pubSlug}/${article.slug}` : `/stories/${article.slug}`;
  }
  return pubSlug ? `/article/${pubSlug}/${article.slug}` : `/articles/${article.slug}`;
}

export function authorHref(username: string): string {
  return `/authors/${encodeURIComponent(username)}`;
}

export function publicationHref(slug: string): string {
  return `/publications/${encodeURIComponent(slug)}`;
}

export function publicationRssHref(slug: string): string {
  return `/api/v1/public/publications/${encodeURIComponent(slug)}/feed.xml`;
}

export function topicHref(slug: string): string {
  return `/topics/${encodeURIComponent(slug)}`;
}

export function sectionHref(slug: string): string {
  return `/sections/${encodeURIComponent(slug)}`;
}

export function studioArticleHref(id: string): string {
  return `/studio/articles/${encodeURIComponent(id)}`;
}

export function messageRecipientHref(username: string): string {
  return `/messages?recipient=${encodeURIComponent(username)}`;
}

export function safeRelativeHref(href: string | undefined | null, fallback = "/discover"): string {
  if (!href) return fallback;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  return fallback;
}
