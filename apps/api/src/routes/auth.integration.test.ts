import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import express, { type Request, type RequestHandler } from "express";
import pinoHttp from "pino-http";
import test from "node:test";
import { createDatabase } from "../config/database";
import type { AuthRateLimitDimension } from "../config/auth-rate-limit";
import { errorHandler } from "../middleware/errors";
import { createAuthenticate, issueSession } from "../middleware/authenticate";
import { createAuthRoutes } from "./auth.routes";
import { createAuthToken, hashAuthToken } from "../services/auth-tokens";

const testDatabaseUrl = process.env.AUTH_TEST_DATABASE_URL;

test("password registration, verification, reset, session invalidation, and rate limits", {
  skip: !testDatabaseUrl
}, async () => {
  const database = createDatabase(testDatabaseUrl!);
  const sentTokens = { verification: [] as string[], reset: [] as string[] };
  const rateCounts = new Map<string, number>();
  let failVerificationDelivery = false;

  const testRateLimit = (
    name: string,
    limit: number,
    _windowSeconds: number,
    dimensions: AuthRateLimitDimension[] = ["ip"]
  ): RequestHandler => (request, response, next) => {
    for (const dimension of dimensions) {
      const value = dimension === "ip"
        ? request.ip || "unknown"
        : typeof request.body?.email === "string" ? request.body.email.toLowerCase() : "";
      if (!value) continue;
      const key = `${name}:${dimension}:${value}`;
      const count = (rateCounts.get(key) ?? 0) + 1;
      rateCounts.set(key, count);
      const effectiveLimit = name === "add-password" ? 10 : limit;
      if (count > effectiveLimit) {
        response.status(429).json({ error: "Too many requests. Please try again later." });
        return;
      }
    }
    next();
  };
  const testConsumeLimit = async (name: string, dimension: AuthRateLimitDimension, value: string, limit: number) => {
    const key = `${name}:${dimension}:${value}`;
    const count = (rateCounts.get(key) ?? 0) + 1;
    rateCounts.set(key, count);
    if (count > limit) throw new Error("Test rate limit exceeded");
  };
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use(pinoHttp({ level: "silent" }));
  app.get("/test/session/:userId", (request, response, next) => {
    void issueSession(request.params.userId, response, undefined, database)
      .then(() => response.status(204).end(), next);
  });
  app.use("/api/v1/auth", createAuthRoutes({
    database,
    rateLimit: testRateLimit,
    consumeRateLimit: testConsumeLimit,
    authenticate: createAuthenticate(database),
    sendVerificationEmail: async (_email, _name, token) => {
      if (failVerificationDelivery) throw new Error("SMTP delivery unavailable");
      sentTokens.verification.push(token);
    },
    sendPasswordResetEmail: async (_email, _name, token) => { sentTokens.reset.push(token); }
  }));
  app.use(errorHandler);

  const server = app.listen(0);
  let email = "";
  let userId = "";
  let failedDeliveryEmail = "";
  let oauthEmail = "";
  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const origin = `${baseUrl}/api/v1/auth`;
    email = `auth-test-${randomUUID()}@gmail.com`;
    const request = (path: string, method: string, body?: object, cookie?: string) => fetch(`${origin}${path}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(cookie ? { cookie } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const credentials = { email: ` ${email.toUpperCase()} `, name: "Auth Test Reporter", username: `auth_${randomUUID().replace(/-/g, "").slice(0, 20)}`, password: "Initial-password-123", acceptedTerms: true };

    const registration = await request("/register", "POST", credentials);
    assert.equal(registration.status, 202);
    assert.equal(sentTokens.verification.length, 1);
    const persistedRegistration = await database.user.findUniqueOrThrow({ where: { email } });
    assert.equal(persistedRegistration.email, email);
    assert.equal(persistedRegistration.emailVerified, false);
    assert.notEqual(persistedRegistration.passwordHash, credentials.password);
    assert.match(persistedRegistration.passwordHash || "", /^\$2[aby]\$/);
    const registrationResponse = await registration.clone().text();
    assert.equal(registrationResponse.includes(credentials.password), false);
    assert.equal(registrationResponse.includes(sentTokens.verification[0]), false);
    assert.equal((await request("/register", "POST", credentials)).status, 202);
    assert.equal(await database.user.count({ where: { email } }), 1);
    assert.equal(sentTokens.verification.length, 1);
    assert.equal((await request("/login", "POST", { email, password: credentials.password })).status, 403);

    failedDeliveryEmail = `delivery-failure-${randomUUID()}@gmail.com`;
    failVerificationDelivery = true;
    const failedDeliveryPassword = "Unsent-verification-password-456";
    const failedDelivery = await request("/register", "POST", {
      email: failedDeliveryEmail,
      name: "Delivery Failure Reporter",
      username: `delivery_${randomUUID().replace(/-/g, "").slice(0, 20)}`,
      password: failedDeliveryPassword,
      acceptedTerms: true
    });
    assert.equal(failedDelivery.status, 503);
    const failedDeliveryBody = await failedDelivery.text();
    assert.match(failedDeliveryBody, /account was created, but the verification email could not be sent/i);
    assert.equal(failedDeliveryBody.includes(failedDeliveryPassword), false);
    const persistedAfterDeliveryFailure = await database.user.findUniqueOrThrow({ where: { email: failedDeliveryEmail } });
    assert.equal(persistedAfterDeliveryFailure.emailVerified, false);
    assert.equal(await database.verificationToken.count({ where: { userId: persistedAfterDeliveryFailure.id, usedAt: null } }), 1);
    failVerificationDelivery = false;
    assert.equal((await request("/resend-verification", "POST", { email: failedDeliveryEmail })).status, 200);
    assert.equal(sentTokens.verification.length, 2);
    assert.equal((await request(`/verify-email?token=${encodeURIComponent(sentTokens.verification[1])}`, "GET")).status, 200);

    const verify = await request(`/verify-email?token=${encodeURIComponent(sentTokens.verification[0])}`, "GET");
    assert.equal(verify.status, 200, await verify.text());
    assert.equal((await request(`/verify-email?token=${encodeURIComponent(sentTokens.verification[0])}`, "GET")).status, 400);

    const login = await request("/login", "POST", { email: ` ${email.toUpperCase()} `, password: credentials.password });
    assert.equal(login.status, 200);
    const oldSession = login.headers.get("set-cookie")?.split(";")[0];
    assert.ok(oldSession);
    assert.equal((await request("/me", "GET", undefined, oldSession)).status, 200);
    userId = (await database.user.findUniqueOrThrow({ where: { email } })).id;
    const listedSessions = await request("/sessions", "GET", undefined, oldSession);
    assert.equal(listedSessions.status, 200);
    assert.equal((await listedSessions.json() as { sessions: { current: boolean }[] }).sessions[0].current, true);

    const profile = await request("/me", "PATCH", { name: "Updated Reporter", bio: "Reporting on public records." }, oldSession);
    assert.equal(profile.status, 200);
    assert.deepEqual((await profile.json() as { user: { name: string; bio: string } }).user, {
      id: userId,
      email,
      name: "Updated Reporter",
      username: credentials.username,
      avatarUrl: null,
      bio: "Reporting on public records.",
      linkedAccounts: { google: false, github: false, ieee: false, password: true }
    });

    const missingAccountReset = await request("/request-password-reset", "POST", { email: `missing-${randomUUID()}@example.invalid` });
    const existingAccountReset = await request("/request-password-reset", "POST", { email });
    assert.equal(missingAccountReset.status, 200);
    assert.equal(existingAccountReset.status, 200);
    assert.deepEqual(await missingAccountReset.json(), await existingAccountReset.json());
    assert.equal(sentTokens.reset.length, 1);

    const newPassword = "Replacement-password-456";
    const reset = await request("/reset-password", "POST", { token: sentTokens.reset[0], password: newPassword });
    assert.equal(reset.status, 200);
    assert.equal((await request("/reset-password", "POST", { token: sentTokens.reset[0], password: "Reused-token-password-789" })).status, 400);
    assert.equal((await request("/me", "GET", undefined, oldSession)).status, 401);
    assert.equal((await request("/login", "POST", { email, password: credentials.password })).status, 401);
    const replacementLogin = await request("/login", "POST", { email, password: newPassword });
    assert.equal(replacementLogin.status, 200);
    const replacementSession = replacementLogin.headers.get("set-cookie")?.split(";")[0];
    assert.ok(replacementSession);
    const sessionsAfterReset = await request("/sessions", "GET", undefined, replacementSession);
    assert.equal((await sessionsAfterReset.json() as { sessions: { current: boolean }[] }).sessions.length, 1);

    const logout = await request("/logout", "POST", undefined, replacementSession);
    assert.equal(logout.status, 204);
    assert.equal((await request("/me", "GET", undefined, replacementSession)).status, 401);

    oauthEmail = `oauth-${randomUUID()}@gmail.com`;
    const oauthAccount = await database.user.create({
      data: {
        email: oauthEmail,
        name: "OAuth Test Reporter",
        username: `oauth_${randomUUID().replace(/-/g, "").slice(0, 20)}`,
        googleSubject: `google-${randomUUID()}`,
        emailVerified: true
      },
      select: { id: true, email: true }
    });
    const newOAuthPassword = "OAuth-account-password-456";
    assert.equal((await request("/add-password", "POST", { password: newOAuthPassword, confirmation: newOAuthPassword })).status, 401);
    const issueOAuthSession = async () => {
      const response = await fetch(`${baseUrl}/test/session/${oauthAccount.id}`);
      assert.equal(response.status, 204);
      const cookie = response.headers.get("set-cookie")?.split(";")[0];
      assert.ok(cookie);
      return cookie;
    };
    const staleOAuthSession = await issueOAuthSession();
    const staleSession = await database.userSession.findFirstOrThrow({
      where: { userId: oauthAccount.id, revokedAt: null },
      orderBy: { createdAt: "desc" }
    });
    await database.userSession.update({
      where: { id: staleSession.id },
      data: { createdAt: new Date(Date.now() - 11 * 60 * 1000) }
    });
    assert.equal((await request("/add-password", "POST", { password: newOAuthPassword, confirmation: newOAuthPassword }, staleOAuthSession)).status, 401);
    const oauthSession = await issueOAuthSession();
    assert.equal((await request("/add-password", "POST", { password: "short", confirmation: "short" }, oauthSession)).status, 400);
    assert.equal((await request("/add-password", "POST", { password: newOAuthPassword, confirmation: "Different-password-789" }, oauthSession)).status, 400);
    const addPassword = await request("/add-password", "POST", { password: newOAuthPassword, confirmation: newOAuthPassword }, oauthSession);
    assert.equal(addPassword.status, 200);
    const passwordSetUser = await database.user.findUniqueOrThrow({ where: { id: oauthAccount.id } });
    assert.ok(passwordSetUser.passwordHash);
    assert.notEqual(passwordSetUser.passwordHash, newOAuthPassword);
    assert.equal((await request("/add-password", "POST", { password: newOAuthPassword, confirmation: newOAuthPassword }, oauthSession)).status, 409);
    const oauthPasswordLogin = await request("/login", "POST", { email: oauthEmail, password: newOAuthPassword });
    assert.equal(oauthPasswordLogin.status, 200);
    const oauthProfile = await request("/me", "GET", undefined, oauthPasswordLogin.headers.get("set-cookie")?.split(";")[0]);
    assert.equal(oauthProfile.status, 200);
    const oauthProfileBody = await oauthProfile.text();
    assert.match(oauthProfileBody, /"password":true/);
    assert.equal(oauthProfileBody.includes(passwordSetUser.passwordHash), false);

    const secondLogin = await request("/login", "POST", { email, password: newPassword });
    const secondSession = secondLogin.headers.get("set-cookie")?.split(";")[0];
    assert.ok(secondSession);
    assert.equal((await request("/logout-all", "POST", undefined, secondSession)).status, 204);
    assert.equal((await request("/me", "GET", undefined, secondSession)).status, 401);

    const deletionLogin = await request("/login", "POST", { email, password: newPassword });
    const deletionSession = deletionLogin.headers.get("set-cookie")?.split(";")[0];
    assert.ok(deletionSession);

    const expiredVerification = createAuthToken(new Date(Date.now() - 60 * 60 * 1000));
    await database.verificationToken.create({
      data: { userId: (await database.user.findUniqueOrThrow({ where: { email } })).id, tokenHash: expiredVerification.tokenHash, expiresAt: expiredVerification.expiresAt }
    });
    assert.equal((await request(`/verify-email?token=${encodeURIComponent(expiredVerification.token)}`, "GET")).status, 400);

    const expiredReset = createAuthToken(new Date(Date.now() - 60 * 60 * 1000));
    await database.passwordResetToken.create({
      data: { userId: (await database.user.findUniqueOrThrow({ where: { email } })).id, tokenHash: expiredReset.tokenHash, expiresAt: expiredReset.expiresAt }
    });
    assert.equal((await request("/reset-password", "POST", { token: expiredReset.token, password: "Expired-token-password-000" })).status, 400);

    rateCounts.clear();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await request("/resend-verification", "POST", { email })).status, 200);
    }
    assert.equal((await request("/resend-verification", "POST", { email })).status, 429);

    const storedToken = await database.passwordResetToken.findUnique({ where: { tokenHash: hashAuthToken(sentTokens.reset[0]) } });
    assert.ok(storedToken?.usedAt);
    const deletion = await request("/account", "DELETE", undefined, deletionSession);
    assert.equal(deletion.status, 204);
    const deletedUser = await database.user.findUniqueOrThrow({ where: { id: userId } });
    assert.equal(deletedUser.name, "Former THANATOS contributor");
    assert.equal(deletedUser.bio, "");
    assert.equal(deletedUser.passwordHash, null);
    assert.ok(deletedUser.deletedAt);
  } finally {
    const cleanupEmails = [email, failedDeliveryEmail, oauthEmail].filter(Boolean);
    await database.user.deleteMany({ where: { email: { in: cleanupEmails } } });
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await database.$disconnect();
  }
});
