import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import { env } from "../config/env";
import { errorHandler } from "../middleware/errors";
import { createAuthRoutes } from "./auth.routes";

test("OAuth callback uses signed JWT state without an OAuth-state cookie", async () => {
  let authenticationCalls = 0;
  const app = express();
  app.use("/api/v1/auth", createAuthRoutes({
    rateLimit: () => (_request, _response, next) => next(),
    authenticate: async (request, _response, next) => {
      authenticationCalls += 1;
      request.userId = "linked-account";
      next();
    }
  }));
  app.use(errorHandler);

  const server = createServer(app);
  server.listen(0);
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not open a TCP port");
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1/auth`;
  const makeState = (provider: string, mode: "login" | "link") => jwt.sign(
    { nonce: "test-nonce", provider, mode },
    env.JWT_SECRET,
    { expiresIn: "10m" }
  );

  try {
    const linkedState = makeState("google", "link");
    const linkedResponse = await fetch(`${baseUrl}/google/callback?state=${encodeURIComponent(linkedState)}`);
    assert.equal(linkedResponse.status, 400);
    assert.equal(authenticationCalls, 1);

    const loginState = makeState("google", "login");
    const loginResponse = await fetch(`${baseUrl}/google/callback?state=${encodeURIComponent(loginState)}`);
    assert.equal(loginResponse.status, 400);
    assert.equal(authenticationCalls, 1);

    const mismatchedState = makeState("google", "link");
    const mismatchedResponse = await fetch(`${baseUrl}/github/callback?state=${encodeURIComponent(mismatchedState)}`);
    assert.equal(mismatchedResponse.status, 400);
    assert.equal(authenticationCalls, 1);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
