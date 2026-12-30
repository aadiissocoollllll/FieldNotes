ALTER TABLE "ArticleComment"
ADD COLUMN "parentId" UUID,
ADD COLUMN "editedAt" TIMESTAMP(3);

CREATE INDEX "ArticleComment_parentId_createdAt_idx"
ON "ArticleComment"("parentId", "createdAt");

ALTER TABLE "ArticleComment"
ADD CONSTRAINT "ArticleComment_parentId_fkey"
FOREIGN KEY ("parentId") REFERENCES "ArticleComment"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
