CREATE TABLE "FeedEventOutbox" (
    "id" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedAt" TIMESTAMP(3),
    "publishAttempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "FeedEventOutbox_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "FeedEventOutbox_publishedAt_createdAt_idx"
    ON "FeedEventOutbox"("publishedAt", "createdAt");
