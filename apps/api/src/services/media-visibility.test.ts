import assert from "node:assert/strict";
import { ArticleStatus, ContentVisibility, MediaPurpose } from "../generated/prisma/client";
import { test } from "node:test";
import { isMediaPublic } from "./media-visibility";

test("profile media is public only while the visible profile references it", () => {
  const media = {
    id: "profile-image",
    purpose: MediaPurpose.PROFILE_AVATAR,
    isCover: false,
    owner: { profileVisibility: "PUBLIC", avatarUrl: "/api/v1/media/profile-image/content", coverUrl: null, deletedAt: null },
    article: null
  };
  assert.equal(isMediaPublic(media), true);
  assert.equal(isMediaPublic({ ...media, owner: { ...media.owner, profileVisibility: "PRIVATE" } }), false);
  assert.equal(isMediaPublic({ ...media, owner: { ...media.owner, profileVisibility: "FOLLOWERS_ONLY" } }), false);
  assert.equal(isMediaPublic({ ...media, owner: { ...media.owner, avatarUrl: null } }), false);
});

test("article media is public only when its published public article still references it", () => {
  const media = {
    id: "article-image",
    purpose: MediaPurpose.ARTICLE_IMAGE,
    isCover: false,
    owner: { profileVisibility: "PRIVATE", avatarUrl: null, coverUrl: null, deletedAt: null },
    article: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC }
  };
  const body = "<img src=\"/api/v1/media/article-image/content\">";
  assert.equal(isMediaPublic(media, body), true);
  assert.equal(isMediaPublic(media, ""), false);
  assert.equal(isMediaPublic({ ...media, article: { ...media.article, visibility: ContentVisibility.PRIVATE } }, body), false);
  assert.equal(isMediaPublic({ ...media, article: { ...media.article, status: ArticleStatus.DRAFT } }, body), false);
  assert.equal(isMediaPublic({ ...media, isCover: true }, ""), true);
  assert.equal(isMediaPublic({ ...media, isCover: true, article: { ...media.article, visibility: ContentVisibility.PRIVATE } }, ""), false);
});
