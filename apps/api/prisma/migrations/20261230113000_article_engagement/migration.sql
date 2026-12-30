CREATE TABLE "ArticleLike" (
    "userId" UUID NOT NULL,
    "articleId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArticleLike_pkey" PRIMARY KEY ("userId", "articleId")
);

CREATE TABLE "ArticleRepost" (
    "userId" UUID NOT NULL,
    "articleId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArticleRepost_pkey" PRIMARY KEY ("userId", "articleId")
);

CREATE INDEX "ArticleLike_articleId_createdAt_idx" ON "ArticleLike"("articleId", "createdAt");
CREATE INDEX "ArticleRepost_articleId_createdAt_idx" ON "ArticleRepost"("articleId", "createdAt");

ALTER TABLE "ArticleLike" ADD CONSTRAINT "ArticleLike_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleLike" ADD CONSTRAINT "ArticleLike_articleId_fkey"
    FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleRepost" ADD CONSTRAINT "ArticleRepost_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleRepost" ADD CONSTRAINT "ArticleRepost_articleId_fkey"
    FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
