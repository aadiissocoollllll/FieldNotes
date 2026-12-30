import { Queue } from "bullmq";
import { env } from "./env";

const connection = {
  url: env.REDIS_URL,
  maxRetriesPerRequest: null,
  connectTimeout: 10_000,
  enableReadyCheck: false,
  lazyConnect: true,
  retryStrategy: (attempt: number) => attempt <= 10 ? Math.min(attempt * 500, 5_000) : null
};

let notifications: Queue | undefined;
let accountLifecycle: Queue | undefined;
let documentExtraction: Queue | undefined;

const defaultJobOptions = {
  attempts: 5,
  backoff: { type: "exponential" as const, delay: 5_000 },
  removeOnComplete: { age: 24 * 60 * 60, count: 1_000 },
  removeOnFail: { age: 7 * 24 * 60 * 60, count: 500 }
};

export function getNotificationsQueue(): Queue {
  notifications ??= new Queue("fieldnotes-notifications", { connection, defaultJobOptions });
  return notifications;
}

export function getAccountLifecycleQueue(): Queue {
  accountLifecycle ??= new Queue("fieldnotes-account-lifecycle", { connection, defaultJobOptions });
  return accountLifecycle;
}

export function getDocumentExtractionQueue(): Queue {
  documentExtraction ??= new Queue("fieldnotes-document-extraction", { connection, defaultJobOptions });
  return documentExtraction;
}

export async function closeQueues(): Promise<void> {
  await Promise.all([notifications?.close(), accountLifecycle?.close(), documentExtraction?.close()]);
  notifications = undefined;
  accountLifecycle = undefined;
  documentExtraction = undefined;
}