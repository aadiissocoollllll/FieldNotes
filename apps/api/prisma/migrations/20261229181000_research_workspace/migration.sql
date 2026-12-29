CREATE TABLE "ResearchProject" (
  "id" UUID NOT NULL,
  "ownerId" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResearchProject_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Reference" (
  "id" UUID NOT NULL,
  "ownerId" UUID NOT NULL,
  "projectId" UUID,
  "title" TEXT NOT NULL,
  "authors" TEXT NOT NULL DEFAULT '',
  "year" INTEGER,
  "publication" TEXT NOT NULL DEFAULT '',
  "volume" TEXT NOT NULL DEFAULT '',
  "issue" TEXT NOT NULL DEFAULT '',
  "pages" TEXT NOT NULL DEFAULT '',
  "publisher" TEXT NOT NULL DEFAULT '',
  "doi" TEXT NOT NULL DEFAULT '',
  "url" TEXT NOT NULL DEFAULT '',
  "isbn" TEXT NOT NULL DEFAULT '',
  "issn" TEXT NOT NULL DEFAULT '',
  "abstract" TEXT NOT NULL DEFAULT '',
  "keywords" TEXT NOT NULL DEFAULT '',
  "publicationType" TEXT NOT NULL DEFAULT 'ARTICLE',
  "accessDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Reference_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ArticleReference" (
  "articleId" UUID NOT NULL,
  "referenceId" UUID NOT NULL,
  "citationKey" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArticleReference_pkey" PRIMARY KEY ("articleId","referenceId")
);

ALTER TABLE "Article" ADD COLUMN "projectId" UUID;

CREATE INDEX "ResearchProject_ownerId_status_updatedAt_idx" ON "ResearchProject"("ownerId","status","updatedAt");
CREATE INDEX "Reference_ownerId_projectId_updatedAt_idx" ON "Reference"("ownerId","projectId","updatedAt");
CREATE INDEX "Reference_doi_idx" ON "Reference"("doi");
ALTER TABLE "ResearchProject" ADD CONSTRAINT "ResearchProject_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reference" ADD CONSTRAINT "Reference_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reference" ADD CONSTRAINT "Reference_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Article" ADD CONSTRAINT "Article_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ArticleReference" ADD CONSTRAINT "ArticleReference_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ArticleReference" ADD CONSTRAINT "ArticleReference_referenceId_fkey" FOREIGN KEY ("referenceId") REFERENCES "Reference"("id") ON DELETE CASCADE ON UPDATE CASCADE;
