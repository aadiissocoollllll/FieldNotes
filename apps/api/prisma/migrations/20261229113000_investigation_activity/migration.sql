CREATE TABLE "InvestigationActivity" (
  "id" UUID NOT NULL,
  "investigationId" UUID NOT NULL,
  "actorId" UUID NOT NULL,
  "action" TEXT NOT NULL,
  "detail" TEXT NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InvestigationActivity_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "InvestigationActivity_investigationId_createdAt_idx"
ON "InvestigationActivity"("investigationId", "createdAt");

ALTER TABLE "InvestigationActivity"
ADD CONSTRAINT "InvestigationActivity_investigationId_fkey"
FOREIGN KEY ("investigationId") REFERENCES "Investigation"("id") ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT "InvestigationActivity_actorId_fkey"
FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
