CREATE TYPE "ContentType" AS ENUM (
  'STORY',
  'ARTICLE',
  'INVESTIGATION',
  'INTERVIEW',
  'ESSAY',
  'ANALYSIS',
  'OPINION',
  'REVIEW',
  'EXPLAINER',
  'RESEARCH_PAPER',
  'RESEARCH_NOTE',
  'WHITE_PAPER',
  'TECHNICAL_REPORT',
  'RESEARCH_BRIEF',
  'POLICY_BRIEF',
  'WORKING_PAPER',
  'CASE_STUDY',
  'DATASET'
);

CREATE TYPE "ContentVisibility" AS ENUM ('PUBLIC', 'PRIVATE', 'UNLISTED');
CREATE TYPE "PublicationKind" AS ENUM (
  'EDITORIAL',
  'RESEARCH',
  'INSTITUTIONAL',
  'JOURNAL',
  'MAGAZINE',
  'GENERAL'
);

ALTER TABLE "Publication"
ADD COLUMN "kind" "PublicationKind" NOT NULL DEFAULT 'GENERAL';

ALTER TABLE "Article"
ADD COLUMN "contentType" "ContentType" NOT NULL DEFAULT 'ARTICLE',
ADD COLUMN "visibility" "ContentVisibility" NOT NULL DEFAULT 'PUBLIC',
ADD COLUMN "typeMetadata" JSONB NOT NULL DEFAULT '{}';

UPDATE "Article"
SET "contentType" = CASE "format"
  WHEN 'INVESTIGATION' THEN 'INVESTIGATION'::"ContentType"
  WHEN 'RESEARCH_REPORT' THEN 'RESEARCH_PAPER'::"ContentType"
  WHEN 'TECHNICAL_EXPLAINER' THEN 'EXPLAINER'::"ContentType"
  WHEN 'OPINION' THEN 'OPINION'::"ContentType"
  ELSE 'ARTICLE'::"ContentType"
END;

CREATE TABLE "ArticleContributor" (
  "articleId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'CONTRIBUTOR',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArticleContributor_pkey" PRIMARY KEY ("articleId", "userId")
);

CREATE INDEX "ArticleContributor_userId_articleId_idx"
ON "ArticleContributor"("userId", "articleId");

ALTER TABLE "ArticleContributor"
ADD CONSTRAINT "ArticleContributor_articleId_fkey"
FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "ArticleContributor_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "Article_contentType_status_visibility_publishedAt_idx"
ON "Article"("contentType", "status", "visibility", "publishedAt");
