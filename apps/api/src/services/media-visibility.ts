import { ArticleStatus, ContentVisibility, MediaPurpose } from "../generated/prisma/client";

type MediaVisibilityInput = {
  id: string;
  purpose: MediaPurpose;
  owner: {
    profileVisibility: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    deletedAt: Date | null;
  };
  article: {
    status: ArticleStatus;
    visibility: ContentVisibility;
  } | null;
};

export function isMediaPublic(media: MediaVisibilityInput, articleBody = ""): boolean {
  const url = `/api/v1/media/${media.id}/content`;
  if (media.purpose === MediaPurpose.ARTICLE_IMAGE) {
    return media.article?.status === ArticleStatus.PUBLISHED &&
      media.article.visibility === ContentVisibility.PUBLIC &&
      articleBody.includes(url);
  }
  return !media.owner.deletedAt &&
    media.owner.profileVisibility !== "PRIVATE" &&
    (media.owner.avatarUrl === url || media.owner.coverUrl === url);
}
