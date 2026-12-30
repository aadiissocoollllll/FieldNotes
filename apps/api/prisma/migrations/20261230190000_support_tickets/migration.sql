CREATE TYPE "SupportTicketCategory" AS ENUM (
  'ACCOUNT',
  'LOGIN',
  'TECHNICAL_ISSUE',
  'EDITOR',
  'PUBLISHING',
  'RESEARCH',
  'PRIVACY',
  'SECURITY',
  'COPYRIGHT',
  'OTHER'
);

CREATE TYPE "SupportTicketStatus" AS ENUM (
  'OPEN',
  'IN_PROGRESS',
  'WAITING_ON_USER',
  'RESOLVED',
  'CLOSED'
);

CREATE TYPE "SupportMessageAuthorRole" AS ENUM ('REQUESTER', 'SUPPORT');
CREATE TYPE "SupportTicketEmailKind" AS ENUM (
  'REQUESTER_TICKET_RECEIVED',
  'SUPPORT_TICKET_RECEIVED',
  'REQUESTER_REPLIED',
  'SUPPORT_REPLIED',
  'REQUESTER_STATUS_CHANGED'
);
CREATE TYPE "SupportTicketEmailStatus" AS ENUM (
  'PENDING',
  'PROCESSING',
  'SENT',
  'FAILED',
  'BLOCKED'
);

CREATE TABLE "SupportTicket" (
  "id" UUID NOT NULL,
  "reference" TEXT NOT NULL,
  "requesterId" UUID NOT NULL,
  "category" "SupportTicketCategory" NOT NULL,
  "subjectCipher" TEXT NOT NULL,
  "status" "SupportTicketStatus" NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "closedAt" TIMESTAMP(3),
  CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupportTicketMessage" (
  "id" UUID NOT NULL,
  "ticketId" UUID NOT NULL,
  "authorId" UUID NOT NULL,
  "authorRole" "SupportMessageAuthorRole" NOT NULL,
  "bodyCipher" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SupportTicketMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupportTicketEmail" (
  "id" UUID NOT NULL,
  "ticketId" UUID NOT NULL,
  "messageId" UUID,
  "kind" "SupportTicketEmailKind" NOT NULL,
  "ticketStatus" "SupportTicketStatus",
  "status" "SupportTicketEmailStatus" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processingStartedAt" TIMESTAMP(3),
  "sentAt" TIMESTAMP(3),
  "lastError" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SupportTicketEmail_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SupportTicket_reference_key" ON "SupportTicket"("reference");
CREATE INDEX "SupportTicket_requesterId_updatedAt_idx" ON "SupportTicket"("requesterId", "updatedAt");
CREATE INDEX "SupportTicket_status_updatedAt_idx" ON "SupportTicket"("status", "updatedAt");
CREATE INDEX "SupportTicketMessage_ticketId_createdAt_idx" ON "SupportTicketMessage"("ticketId", "createdAt");
CREATE INDEX "SupportTicketMessage_authorId_createdAt_idx" ON "SupportTicketMessage"("authorId", "createdAt");
CREATE INDEX "SupportTicketEmail_status_nextAttemptAt_createdAt_idx" ON "SupportTicketEmail"("status", "nextAttemptAt", "createdAt");
CREATE INDEX "SupportTicketEmail_ticketId_createdAt_idx" ON "SupportTicketEmail"("ticketId", "createdAt");

ALTER TABLE "SupportTicket"
ADD CONSTRAINT "SupportTicket_requesterId_fkey"
FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SupportTicketMessage"
ADD CONSTRAINT "SupportTicketMessage_ticketId_fkey"
FOREIGN KEY ("ticketId") REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "SupportTicketMessage_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SupportTicketEmail"
ADD CONSTRAINT "SupportTicketEmail_ticketId_fkey"
FOREIGN KEY ("ticketId") REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "SupportTicketEmail_messageId_fkey"
FOREIGN KEY ("messageId") REFERENCES "SupportTicketMessage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
