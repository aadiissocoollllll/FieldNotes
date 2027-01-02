import express from "express";
import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { database } from "./config/database";
import { env } from "./config/env";
import { getNotificationsQueue } from "./config/queue";
import { errorHandler, HttpError } from "./middleware/errors";
import { authRoutes } from "./routes/auth.routes";
import { fileRoutes } from "./routes/file.routes";
import { mediaRoutes } from "./routes/media.routes";
import { investigationRoutes } from "./routes/investigation.routes";
import { platformRoutes } from "./routes/platform.routes";
import { supportRoutes } from "./routes/support.routes";

const app = express();
const allowedOrigins = new Set([env.WEB_ORIGIN]);

function withTimeout<T>(operation: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  return Promise.race([
    operation,
    new Promise<T>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(message)), timeoutMs);
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

const localOrigin = new URL(env.WEB_ORIGIN);
if (localOrigin.hostname.startsWith("www.")) {
  const apex = new URL(localOrigin);
  apex.hostname = localOrigin.hostname.slice(4);
  allowedOrigins.add(apex.origin);
} else if (localOrigin.hostname !== "localhost" && localOrigin.hostname !== "127.0.0.1") {
  const withWww = new URL(localOrigin);
  withWww.hostname = "www." + localOrigin.hostname;
  allowedOrigins.add(withWww.origin);
}
if (localOrigin.hostname === "localhost" || localOrigin.hostname === "127.0.0.1") {
  const alternateOrigin = new URL(localOrigin);
  alternateOrigin.hostname = localOrigin.hostname === "localhost" ? "127.0.0.1" : "localhost";
  allowedOrigins.add(alternateOrigin.origin);
}
app.disable("x-powered-by");
app.set("trust proxy", env.NODE_ENV === "production" ? 1 : false);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "same-site" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", env.WEB_ORIGIN],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"]
}));
app.use((request, _response, next) => {
  const origin = request.get("origin");
  if (origin && !allowedOrigins.has(origin)) {
    next(new HttpError(403, "Request origin is not allowed"));
    return;
  }
  next();
});
app.use(pinoHttp({
  level: env.NODE_ENV === "development" ? "info" : "warn",
  redact: {
    paths: ["req.url", "req.headers.cookie", "req.headers.authorization", "res.headers.set-cookie"],
    censor: "[Redacted]"
  }
}));
app.use((request, response, next) => {
  const requestId = request.get("x-request-id") || randomUUID();
  response.setHeader("x-request-id", requestId);
  request.log = request.log.child({ requestId });
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/files", fileRoutes);
app.use("/api/v1/media", mediaRoutes);
app.use("/api/v1/investigations", investigationRoutes);
app.use("/api/v1/support", supportRoutes);
app.use("/api/v1", platformRoutes);

app.get(["/live", "/api/live"], (_request, response) => {
  response.status(200).json({ status: "alive" });
});

app.get(["/ready", "/api/ready"], async (_request, response) => {
  const databaseReady = await database.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
  const redisReady = await withTimeout(
    getNotificationsQueue().getJobCounts(),
    12_000,
    "Redis readiness check timed out"
  ).then(() => true).catch(() => false);
  response.status(databaseReady && redisReady ? 200 : 503).json({
    status: databaseReady && redisReady ? "ready" : "not-ready",
    services: { database: databaseReady, redis: redisReady }
  });
});

app.get(["/health", "/api/health"], async (_request, response) => {
  let databaseHealthy = false;
  let redisHealthy = false;
  try {
    await database.$queryRaw`SELECT 1`;
    databaseHealthy = true;
  } catch (error) {
    console.error("Database health check failed", error);
  }
  try {
    await withTimeout(
      getNotificationsQueue().getJobCounts(),
      12_000,
      "Redis health check timed out"
    );
    redisHealthy = true;
  } catch (error) {
    console.error("Redis health check failed", error);
  }
  const healthy = databaseHealthy && redisHealthy;
  response.status(databaseHealthy ? 200 : 503).json({
    status: healthy ? "healthy" : "degraded",
    services: { database: databaseHealthy, redis: redisHealthy }
  });
});

app.use((_request, _response, next) => next(new HttpError(404, "Route not found")));
app.use(errorHandler);

export default app;
