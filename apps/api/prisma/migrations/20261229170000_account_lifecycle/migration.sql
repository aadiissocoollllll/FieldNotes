ALTER TABLE "User"
ADD COLUMN "profileVisibility" TEXT NOT NULL DEFAULT 'PUBLIC',
ADD COLUMN "showEmail" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "location" TEXT NOT NULL DEFAULT '',
ADD COLUMN "website" TEXT NOT NULL DEFAULT '',
ADD COLUMN "socialLinks" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "inAppNotifications" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "securityNotifications" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "searchIndexing" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "publicAuthorAttribution" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "deletionRequestedAt" TIMESTAMP(3),
ADD COLUMN "deletionState" TEXT NOT NULL DEFAULT 'ACTIVE';

CREATE TABLE "DataExport" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "format" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'QUEUED',
  "storageKey" TEXT NOT NULL DEFAULT '',
  "checksum" TEXT NOT NULL DEFAULT '',
  "fileCount" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DataExport_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AccountDeletionRequest" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'DELETION_REQUESTED',
  "reason" TEXT NOT NULL DEFAULT '',
  "graceEndsAt" TIMESTAMP(3) NOT NULL,
  "cancelledAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccountDeletionRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DataExport_userId_createdAt_idx" ON "DataExport"("userId", "createdAt");
CREATE INDEX "AccountDeletionRequest_userId_state_createdAt_idx" ON "AccountDeletionRequest"("userId", "state", "createdAt");

ALTER TABLE "DataExport" ADD CONSTRAINT "DataExport_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AccountDeletionRequest" ADD CONSTRAINT "AccountDeletionRequest_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DataExport"
ADD COLUMN "progress" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "errorCode" TEXT NOT NULL DEFAULT '',
ADD COLUMN "errorDetail" TEXT NOT NULL DEFAULT '',
ADD COLUMN "downloadTokenHash" TEXT NOT NULL DEFAULT '',
ADD COLUMN "requestedFormat" TEXT NOT NULL DEFAULT '';

ALTER TABLE "AccountDeletionRequest"
ADD COLUMN "progress" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "errorCode" TEXT NOT NULL DEFAULT '',
ADD COLUMN "errorDetail" TEXT NOT NULL DEFAULT '';

