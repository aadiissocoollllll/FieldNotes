import { Queue } from "bullmq";
import { env } from "./env";

const connection = {
  url: env.REDIS_URL,
  maxRetriesPerRequest: null,
  connectTimeout: 5_000,
  enableReadyCheck: false,
  lazyConnect: true,
  retryStrategy: (attempt: number) => Math.min(attempt * 1_000, 5_000)
};

export const notifications = new Queue("fieldnotes-notifications", {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 5_000 },
    removeOnComplete: { age: 24 * 60 * 60, count: 1_000 },
    removeOnFail: { age: 7 * 24 * 60 * 60, count: 500 }
  }
});

export const accountLifecycle = new Queue("fieldnotes-account-lifecycle", {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 5_000 },
    removeOnComplete: { age: 24 * 60 * 60, count: 1_000 },
    removeOnFail: { age: 7 * 24 * 60 * 60, count: 500 }
  }
});