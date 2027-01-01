import { ArticleFormat, ArticleStatus, ContentVisibility, ContentType, EditorialSection } from "../generated/prisma/client";
import type { Prisma } from "../generated/prisma/client";

export type DiscoveryFilters = {
  q?: string;
  section?: EditorialSection;
  format?: ArticleFormat;
  topic?: string;
  publication?: string;
  author?: string;
  since?: "7d" | "30d" | "365d";
  contentType?: ContentType;
};

export const RESEARCH_CONTENT_TYPES: ContentType[] = [
  ContentType.RESEARCH_PAPER,
  ContentType.RESEARCH_NOTE,
  ContentType.WHITE_PAPER,
  ContentType.TECHNICAL_REPORT,
  ContentType.RESEARCH_BRIEF,
  ContentType.POLICY_BRIEF,
  ContentType.WORKING_PAPER,
  ContentType.CASE_STUDY,
  ContentType.DATASET,
  ContentType.LITERATURE_REVIEW,
  ContentType.REVIEW_ARTICLE
];

export const EDITORIAL_CONTENT_TYPES: ContentType[] = [
  ContentType.STORY,
  ContentType.ARTICLE,
  ContentType.INVESTIGATION,
  ContentType.INTERVIEW,
  ContentType.ESSAY,
  ContentType.ANALYSIS,
  ContentType.OPINION,
  ContentType.REVIEW,
  ContentType.EXPLAINER
];

export function buildPublicArticleWhere(filters: DiscoveryFilters): Prisma.ArticleWhereInput {
  return {
    status: ArticleStatus.PUBLISHED,
    visibility: ContentVisibility.PUBLIC,
    ...(filters.contentType ? { contentType: filters.contentType } : {}),
    ...(filters.section ? { section: filters.section } : {}),
    ...(filters.format ? { format: filters.format } : {}),
    ...(filters.topic ? { topics: { some: { topic: { slug: filters.topic } } } } : {}),
    ...(filters.publication ? { publication: { slug: filters.publication } } : {}),
    ...(filters.author ? { author: { username: filters.author } } : {}),
    ...(filters.since ? { publishedAt: { gte: new Date(Date.now() - Number.parseInt(filters.since, 10) * 24 * 60 * 60 * 1000) } } : {}),
    ...(filters.q ? {
      OR: [
        { title: { contains: filters.q, mode: "insensitive" } },
        { subtitle: { contains: filters.q, mode: "insensitive" } },
        { excerpt: { contains: filters.q, mode: "insensitive" } }
      ]
    } : {})
  };
}
