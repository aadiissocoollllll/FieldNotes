ALTER TABLE "SourceFile"
ADD COLUMN "extractionStatus" TEXT NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN "extractionError" TEXT NOT NULL DEFAULT '',
ADD COLUMN "extractedTextCipher" TEXT NOT NULL DEFAULT '',
ADD COLUMN "searchTokens" TEXT[] NOT NULL DEFAULT '{}';

CREATE INDEX "SourceFile_searchTokens_idx" ON "SourceFile" USING GIN ("searchTokens");
