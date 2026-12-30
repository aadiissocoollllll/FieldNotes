ALTER TABLE "MediaAsset"
ADD COLUMN "isCover" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "MediaAsset_articleId_isCover_idx"
ON "MediaAsset"("articleId", "isCover");

CREATE TABLE "ArticleComment" (
  "id" UUID NOT NULL,
  "articleId" UUID NOT NULL,
  "authorId" UUID NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "ArticleComment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ArticleComment_articleId_createdAt_idx"
ON "ArticleComment"("articleId", "createdAt");

CREATE INDEX "ArticleComment_authorId_createdAt_idx"
ON "ArticleComment"("authorId", "createdAt");

ALTER TABLE "ArticleComment"
ADD CONSTRAINT "ArticleComment_articleId_fkey"
FOREIGN KEY ("articleId") REFERENCES "Article"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ArticleComment"
ADD CONSTRAINT "ArticleComment_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
