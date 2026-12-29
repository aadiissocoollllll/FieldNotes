ALTER TABLE "Article"
ADD COLUMN "scheduledAt" TIMESTAMP(3);

CREATE TABLE "ArticleBookmark" (
    "userId" UUID NOT NULL,
    "articleId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArticleBookmark_pkey" PRIMARY KEY ("userId", "articleId")
);

CREATE INDEX "ArticleBookmark_articleId_createdAt_idx"
ON "ArticleBookmark"("articleId", "createdAt");

ALTER TABLE "ArticleBookmark"
ADD CONSTRAINT "ArticleBookmark_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "ArticleBookmark_articleId_fkey"
FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "AuthorFollow" (
    "followerId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuthorFollow_pkey" PRIMARY KEY ("followerId", "authorId")
);

CREATE INDEX "AuthorFollow_authorId_createdAt_idx"
ON "AuthorFollow"("authorId", "createdAt");

ALTER TABLE "AuthorFollow"
ADD CONSTRAINT "AuthorFollow_followerId_fkey"
FOREIGN KEY ("followerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "AuthorFollow_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PublicationFollow" (
    "userId" UUID NOT NULL,
    "publicationId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PublicationFollow_pkey" PRIMARY KEY ("userId", "publicationId")
);

CREATE INDEX "PublicationFollow_publicationId_createdAt_idx"
ON "PublicationFollow"("publicationId", "createdAt");

ALTER TABLE "PublicationFollow"
ADD CONSTRAINT "PublicationFollow_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "PublicationFollow_publicationId_fkey"
FOREIGN KEY ("publicationId") REFERENCES "Publication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "TopicFollow" (
    "userId" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TopicFollow_pkey" PRIMARY KEY ("userId", "topicId")
);

CREATE INDEX "TopicFollow_topicId_createdAt_idx"
ON "TopicFollow"("topicId", "createdAt");

ALTER TABLE "TopicFollow"
ADD CONSTRAINT "TopicFollow_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "TopicFollow_topicId_fkey"
FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "href" TEXT NOT NULL DEFAULT '',
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Notification_userId_readAt_createdAt_idx"
ON "Notification"("userId", "readAt", "createdAt");

ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
