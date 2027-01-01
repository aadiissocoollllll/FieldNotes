-- AlterTable: add optional device-side E2E encryption fields to direct messages
-- Existing rows continue to use server-side bodyCipher with empty e2e* defaults.
ALTER TABLE "Message"
  ADD COLUMN IF NOT EXISTS "e2eCiphertext" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "e2eNonce" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "e2eAlgorithm" TEXT NOT NULL DEFAULT '';
