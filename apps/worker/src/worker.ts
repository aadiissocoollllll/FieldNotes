import { config } from "dotenv";
import { resolve } from "node:path";
import { Worker } from "bullmq";
import Redis from "ioredis";
import pino from "pino";

config({ path: resolve(__dirname, "../../../.env") });
const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const redisUrl = process.env.REDIS_URL;
if (!redisUrl) throw new Error("REDIS_URL is required");
const redisConnectionOptions = {
  connectTimeout: 10_000,
  enableReadyCheck: false,
  lazyConnect: true,
  maxRetriesPerRequest: null,
  retryStrategy: (attempt: number) => attempt <= 10 ? Math.min(attempt * 500, 5_000) : null
};
const heartbeatIntervalMs = Number(process.env.WORKER_HEARTBEAT_INTERVAL_MS || 30_000);
if (!Number.isSafeInteger(heartbeatIntervalMs) || heartbeatIntervalMs < 1_000) {
  throw new Error("WORKER_HEARTBEAT_INTERVAL_MS must be an integer of at least 1000");
}

const heartbeatKey = "fieldnotes:worker:last-seen";
const heartbeatConnection = new Redis(redisUrl, redisConnectionOptions);
const worker = new Worker("fieldnotes-notifications", async (job) => {
  logger.info({ jobId: job.id, type: job.name }, "Notification event received");
  if (job.name === "schedule-publish") {
    const articleId = String(job.data?.articleId || "");
    if (!articleId) throw new Error("Scheduled publishing job is missing articleId");
    const apiUrl = process.env.THANATOS_API_INTERNAL_URL || process.env.FIELDNOTES_API_INTERNAL_URL;
    if (!apiUrl) throw new Error("THANATOS_API_INTERNAL_URL or FIELDNOTES_API_INTERNAL_URL is required");
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is required for scheduled publishing");
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/internal/scheduled/${encodeURIComponent(articleId)}/publish`, {
      method: "POST",
      headers: { "x-fieldnotes-job-secret": secret, "content-type": "application/json" },
      body: "{}"
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(`Scheduled publishing failed (${response.status}): ${body.slice(0, 500)}`);
    }
  }
}, {
  connection: { url: redisUrl, ...redisConnectionOptions },
  concurrency: 5
});

async function writeHeartbeat(): Promise<void> {
  try {
    await heartbeatConnection.set(heartbeatKey, Date.now().toString());
  } catch (error) {
    logger.error({ error }, "Failed to update worker heartbeat");
  }
}

void writeHeartbeat();
const heartbeatTimer = setInterval(() => void writeHeartbeat(), heartbeatIntervalMs);
heartbeatTimer.unref();

worker.on("completed", (job) => logger.info({ jobId: job.id }, "Background job completed"));
worker.on("failed", (job, error) => logger.error({ jobId: job?.id, error }, "Background job failed"));
worker.on("error", (error) => logger.error({ error }, "Notification worker error"));

let stopping = false;
async function stop(signal: string): Promise<void> {
  if (stopping) return;
  stopping = true;
  logger.info({ signal }, "Stopping notification worker");
  clearInterval(heartbeatTimer);
  await worker.close();
  await heartbeatConnection.quit();
}

process.on("SIGTERM", () => void stop("SIGTERM").catch((error: unknown) => {
  logger.error({ error }, "Failed to stop notification worker cleanly");
  process.exitCode = 1;
}));
process.on("SIGINT", () => void stop("SIGINT").catch((error: unknown) => {
  logger.error({ error }, "Failed to stop notification worker cleanly");
  process.exitCode = 1;
}));
