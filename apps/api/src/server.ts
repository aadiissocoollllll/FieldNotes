import { database } from "./config/database";
import { env } from "./config/env";
import { closeQueues } from "./config/queue";
import { closeAuthRateLimit } from "./config/auth-rate-limit";
import { closeStorageConnections } from "./services/storage";
import app from "./app";

const server = app.listen(env.API_PORT, "0.0.0.0", () => {
  console.info(`THANATOS API listening on port ${env.API_PORT}`);
});

async function shutdown(signal: string): Promise<void> {
  console.info(`${signal} received; shutting down`);
  server.close(async (error) => {
    if (error) {
      console.error("HTTP server shutdown failed", error);
      process.exitCode = 1;
    }
    closeStorageConnections();
    await Promise.all([database.$disconnect(), closeQueues(), closeAuthRateLimit()]);
    process.exit();
  });
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
