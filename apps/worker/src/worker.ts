import { config } from "dotenv";
import { resolve } from "node:path";
import { Worker } from "bullmq";
import Redis from "ioredis";
import { Kafka } from "kafkajs";
import pino from "pino";
import { extractDocumentText } from "./document-extraction";

config({ path: resolve(__dirname, "../../../.env") });
const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const redisUrl = process.env.REDIS_URL;
if (!redisUrl) throw new Error("REDIS_URL is required");
if (process.env.NODE_ENV === "production" && !process.env.KAFKA_BROKERS) {
  throw new Error("KAFKA_BROKERS is required in production");
}
const kafkaSslSetting = process.env.KAFKA_SSL || "false";
if (!["true", "false"].includes(kafkaSslSetting)) throw new Error("KAFKA_SSL must be true or false");
if (process.env.NODE_ENV === "production" && kafkaSslSetting !== "true") {
  throw new Error("KAFKA_SSL=true is required in production");
}
const kafkaBrokers = (process.env.KAFKA_BROKERS || "localhost:9092")
  .split(",")
  .map((broker) => broker.trim())
  .filter(Boolean);
if (kafkaBrokers.length === 0) throw new Error("KAFKA_BROKERS must contain at least one broker");
const kafkaUsername = process.env.KAFKA_SASL_USERNAME || "";
const kafkaPassword = process.env.KAFKA_SASL_PASSWORD || "";
function parseKafkaMechanism(value: string | undefined): "plain" | "scram-sha-256" | "scram-sha-512" {
  switch (value || "plain") {
    case "plain": return "plain";
    case "scram-sha-256": return "scram-sha-256";
    case "scram-sha-512": return "scram-sha-512";
    default: throw new Error("KAFKA_SASL_MECHANISM must be plain, scram-sha-256, or scram-sha-512");
  }
}
const kafkaMechanism = parseKafkaMechanism(process.env.KAFKA_SASL_MECHANISM);
if (Boolean(kafkaUsername) !== Boolean(kafkaPassword)) {
  throw new Error("KAFKA_SASL_USERNAME and KAFKA_SASL_PASSWORD must be set together");
}
function kafkaSaslConfig() {
  if (!kafkaUsername || !kafkaPassword) return undefined;
  switch (kafkaMechanism) {
    case "plain": return { mechanism: "plain" as const, username: kafkaUsername, password: kafkaPassword };
    case "scram-sha-256": return { mechanism: "scram-sha-256" as const, username: kafkaUsername, password: kafkaPassword };
    case "scram-sha-512": return { mechanism: "scram-sha-512" as const, username: kafkaUsername, password: kafkaPassword };
  }
}
const kafkaSasl = kafkaSaslConfig();
const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || "fieldnotes-worker",
  brokers: kafkaBrokers,
  ssl: kafkaSslSetting === "true",
  ...(kafkaSasl ? { sasl: kafkaSasl } : {})
});
const kafkaProducer = kafka.producer({ idempotent: true, maxInFlightRequests: 1, allowAutoTopicCreation: false });
const feedEventsTopic = process.env.KAFKA_FEED_EVENTS_TOPIC || "fieldnotes.feed.events";
let kafkaConnected = false;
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
let stopping = false;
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
      headers: { "x-thanatos-job-secret": secret, "content-type": "application/json" },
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

const accountLifecycleWorker = new Worker("fieldnotes-account-lifecycle", async (job) => {
  if (job.name !== "delete-account") throw new Error(`Unsupported account lifecycle job: ${job.name}`);
  const userId = String(job.data?.userId || "");
  const deletionRequestId = String(job.data?.deletionRequestId || "");
  if (!userId || !deletionRequestId) throw new Error("Account deletion job is missing its request identifiers");
  const apiUrl = process.env.THANATOS_API_INTERNAL_URL || process.env.FIELDNOTES_API_INTERNAL_URL;
  if (!apiUrl) throw new Error("THANATOS_API_INTERNAL_URL or FIELDNOTES_API_INTERNAL_URL is required");
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for account deletion");
  const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/account`, {
    method: "DELETE",
    headers: { "x-thanatos-job-secret": secret, "content-type": "application/json" },
    body: JSON.stringify({ userId, deletionRequestId })
  });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Account deletion failed (${response.status}): ${body.slice(0, 500)}`);
  }
}, {
  connection: { url: redisUrl, ...redisConnectionOptions },
  concurrency: 1
});

const documentExtractionWorker = new Worker("fieldnotes-document-extraction", async (job) => {
  const fileId = String(job.data?.fileId || "");
  if (!fileId) throw new Error("Document extraction job is missing fileId");
  const apiUrl = process.env.THANATOS_API_INTERNAL_URL || process.env.FIELDNOTES_API_INTERNAL_URL;
  if (!apiUrl) throw new Error("THANATOS_API_INTERNAL_URL or FIELDNOTES_API_INTERNAL_URL is required");
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for document extraction");
  const endpoint = `${apiUrl.replace(/\/$/, "")}/files/internal/${encodeURIComponent(fileId)}`;
  const headers = { "x-thanatos-job-secret": secret };
  const sourceResponse = await fetch(`${endpoint}/extraction-input`, { method: "POST", headers });
  if (sourceResponse.status === 204) return;
  if (!sourceResponse.ok) {
    throw new Error(`Document extraction input failed (${sourceResponse.status})`);
  }
  const mimeType = sourceResponse.headers.get("x-file-mime-type");
  if (!mimeType) throw new Error("Document extraction input did not include its MIME type");
  const buffer = Buffer.from(await sourceResponse.arrayBuffer());

  let result: { status: "READY" | "PARTIAL" | "NO_TEXT" | "FAILED"; text: string; error: string };
  try {
    const extracted = await extractDocumentText(buffer, mimeType);
    result = extracted.text
      ? {
          status: extracted.partial ? "PARTIAL" : "READY",
          text: extracted.text,
          error: extracted.partial ? "Only the first 100,000 characters are indexed." : ""
        }
      : {
          status: "NO_TEXT",
          text: "",
          error: "No searchable text was found. Scanned PDFs and images need OCR before they can be indexed."
        };
  } catch (error) {
    logger.warn({ fileId, errorName: error instanceof Error ? error.name : "UnknownError" }, "Source document text extraction failed");
    result = {
      status: "FAILED",
      text: "",
      error: "Text could not be extracted. Check that the file is not encrypted or damaged."
    };
  }

  const resultResponse = await fetch(`${endpoint}/extraction-result`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify(result)
  });
  if (!resultResponse.ok) {
    throw new Error(`Document extraction result could not be saved (${resultResponse.status})`);
  }
}, {
  connection: { url: redisUrl, ...redisConnectionOptions },
  concurrency: 2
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
accountLifecycleWorker.on("completed", (job) => logger.info({ jobId: job.id }, "Account lifecycle job completed"));
accountLifecycleWorker.on("failed", (job, error) => logger.error({ jobId: job?.id, error }, "Account lifecycle job failed"));
accountLifecycleWorker.on("error", (error) => logger.error({ error }, "Account lifecycle worker error"));
documentExtractionWorker.on("completed", (job) => logger.info({ jobId: job.id }, "Document extraction completed"));
documentExtractionWorker.on("failed", (job, error) => logger.error({ jobId: job?.id, error }, "Document extraction job failed"));
documentExtractionWorker.on("error", (error) => logger.error({ error }, "Document extraction worker error"));

type FeedEvent = {
  id: string;
  eventType: string;
  payload: unknown;
  createdAt: string;
};

async function flushFeedEvents(): Promise<void> {
  const apiUrl = process.env.THANATOS_API_INTERNAL_URL || process.env.FIELDNOTES_API_INTERNAL_URL;
  if (!apiUrl) throw new Error("THANATOS_API_INTERNAL_URL or FIELDNOTES_API_INTERNAL_URL is required");
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for feed event delivery");
  const baseUrl = apiUrl.replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/internal/feed-events?limit=50`, {
    headers: { "x-thanatos-job-secret": secret },
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error(`Feed event fetch failed (${response.status})`);
  const { events } = await response.json() as { events: FeedEvent[] };
  if (events.length === 0) return;
  if (!kafkaConnected) {
    await kafkaProducer.connect();
    kafkaConnected = true;
  }

  for (const event of events) {
    await kafkaProducer.send({
      topic: feedEventsTopic,
      messages: [{
        key: event.id,
        value: JSON.stringify({
          eventId: event.id,
          type: event.eventType,
          occurredAt: event.createdAt,
          ...((event.payload && typeof event.payload === "object") ? event.payload as object : {})
        })
      }]
    });
    const acknowledged = await fetch(`${baseUrl}/internal/feed-events/${encodeURIComponent(event.id)}/ack`, {
      method: "POST",
      headers: { "x-thanatos-job-secret": secret },
      signal: AbortSignal.timeout(10_000)
    });
    if (!acknowledged.ok) throw new Error(`Feed event acknowledgement failed (${acknowledged.status})`);
    logger.info({ eventId: event.id, type: event.eventType }, "Feed event published to Kafka");
  }
}

async function runFeedEventPublisher(): Promise<void> {
  while (!stopping) {
    try {
      await flushFeedEvents();
    } catch (error) {
      logger.error({ error }, "Kafka feed event publishing failed; pending events will be retried");
    }
    await new Promise((resolve) => setTimeout(resolve, 3_000));
  }
}

const feedEventPublisher = runFeedEventPublisher();

async function runSupportEmailDispatcher(): Promise<void> {
  while (!stopping) {
    try {
      const apiUrl = process.env.THANATOS_API_INTERNAL_URL || process.env.FIELDNOTES_API_INTERNAL_URL;
      if (!apiUrl) throw new Error("THANATOS_API_INTERNAL_URL or FIELDNOTES_API_INTERNAL_URL is required");
      const secret = process.env.JWT_SECRET;
      if (!secret) throw new Error("JWT_SECRET is required for support email delivery");
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/support/internal/email-outbox/process`, {
        method: "POST",
        headers: { "x-thanatos-job-secret": secret, "content-type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(20_000)
      });
      if (!response.ok) throw new Error(`Support email dispatch failed (${response.status})`);
      const result = await response.json() as { processed: number; sent: number; retrying: number; failed: number };
      if (result.processed > 0) logger.info(result, "Support ticket email outbox processed");
    } catch (error) {
      logger.error({ error }, "Support ticket email outbox dispatch failed");
    }
    await new Promise((resolve) => setTimeout(resolve, 15_000));
  }
}

const supportEmailDispatcher = runSupportEmailDispatcher();

async function stop(signal: string): Promise<void> {
  if (stopping) return;
  stopping = true;
  logger.info({ signal }, "Stopping notification worker");
  clearInterval(heartbeatTimer);
  await Promise.all([feedEventPublisher, supportEmailDispatcher]);
  await Promise.all([worker.close(), accountLifecycleWorker.close(), documentExtractionWorker.close()]);
  await Promise.all([
    heartbeatConnection.quit(),
    ...(kafkaConnected ? [kafkaProducer.disconnect()] : [])
  ]);
}

process.on("SIGTERM", () => void stop("SIGTERM").catch((error: unknown) => {
  logger.error({ error }, "Failed to stop notification worker cleanly");
  process.exitCode = 1;
}));
process.on("SIGINT", () => void stop("SIGINT").catch((error: unknown) => {
  logger.error({ error }, "Failed to stop notification worker cleanly");
  process.exitCode = 1;
}));
