import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import pinoHttp from "pino-http";
import test from "node:test";
import { createDatabase } from "../config/database";
import { env } from "../config/env";
import { errorHandler } from "../middleware/errors";
import { createAuthenticate, issueSession } from "../middleware/authenticate";
import { createAuthRoutes } from "./auth.routes";

const testDatabaseUrl = process.env.AUTH_TEST_DATABASE_URL;

test("Google and GitHub callbacks create, authenticate, link, and preserve accounts", {
  skip: !testDatabaseUrl
}, async () => {
  const database = createDatabase(testDatabaseUrl!);
  const fixture = randomUUID();
  const existingEmail = `oauth-existing-${fixture}@gmail.com`;
  const googleEmail = `oauth-google-${fixture}@gmail.com`;
  const githubEmail = `oauth-github-${fixture}@gmail.com`;
  const linkedGithubEmail = `oauth-linked-github-${fixture}@gmail.com`;
  const googleSubject = `google-subject-${fixture}`;
  const githubSubject = String(Number.parseInt(fixture.replace(/-/g, "").slice(0, 8), 16));
  const linkedGithubSubject = String(Number.parseInt(fixture.replace(/-/g, "").slice(8, 16), 16));
  const replacementGoogleSubject = `google-replacement-${fixture}`;
  const replacementGithubSubject = String(Number.parseInt(fixture.replace(/-/g, "").slice(16, 24), 16));
  const identities = new Map<string, { provider: "google" | "github"; subject: string; email: string }>([
    ["google-created", { provider: "google", subject: googleSubject, email: googleEmail }],
    ["google-email-conflict", { provider: "google", subject: replacementGoogleSubject, email: existingEmail }],
    ["google-linked-identity", { provider: "google", subject: googleSubject, email: googleEmail }],
    ["google-replacement", { provider: "google", subject: replacementGoogleSubject, email: `google-replacement-${fixture}@gmail.com` }],
    ["github-created", { provider: "github", subject: githubSubject, email: githubEmail }],
    ["github-linked-identity", { provider: "github", subject: linkedGithubSubject, email: linkedGithubEmail }],
    ["github-existing-identity", { provider: "github", subject: githubSubject, email: githubEmail }],
    ["github-replacement", { provider: "github", subject: replacementGithubSubject, email: `github-replacement-${fixture}@gmail.com` }]
  ]);
  const originalFetch = globalThis.fetch;
  const providerFetch: typeof fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.includes("oauth2.googleapis.com/token") || url.includes("github.com/login/oauth/access_token")) {
      const body = typeof init?.body === "string" ? init.body : String(init?.body || "");
      const code = url.includes("github.com") ? (JSON.parse(body) as { code: string }).code : new URLSearchParams(body).get("code");
      if (!code || !identities.has(code)) return Response.json({}, { status: 400 });
      return Response.json({ access_token: `test-access-${code}` });
    }

    const accessToken = new Headers(init?.headers).get("authorization")?.replace(/^Bearer test-access-/, "");
    const identity = accessToken ? identities.get(accessToken) : undefined;
    if (!identity) return originalFetch(input, init);
    if (url.includes("openidconnect.googleapis.com/v1/userinfo")) {
      return Response.json({
        sub: identity.subject,
        email: identity.email,
        name: "OAuth Integration Reporter",
        email_verified: true
      });
    }
    if (url === "https://api.github.com/user") {
      return Response.json({
        id: Number(identity.subject),
        login: "oauth-reporter",
        name: "OAuth Integration Reporter"
      });
    }
    if (url === "https://api.github.com/user/emails") {
      return Response.json([{ email: identity.email, verified: true, primary: true }]);
    }
    return originalFetch(input, init);
  };
  globalThis.fetch = providerFetch;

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
    rateLimit: () => (_request, _response, next) => next(),
    consumeRateLimit: async () => {},
    authenticate: createAuthenticate(database),
    sendVerificationEmail: async () => {},
    sendPasswordResetEmail: async () => {},
    sendEmailChangeEmail: async () => {}
  }));
  app.use(errorHandler);

  const server = app.listen(0);
  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const authUrl = `${baseUrl}/api/v1/auth`;
    const testState = (provider: "google" | "github", mode: "login" | "link") => jwt.sign(
      { nonce: randomBytes(24).toString("hex"), provider, mode },
      env.JWT_SECRET,
      { expiresIn: "10m" }
    );
    const callback = (provider: "google" | "github", code: string, mode: "login" | "link" = "login", session?: string) => {
      const state = testState(provider, mode);
      const cookies = [
        `fieldnotes_oauth_state_${provider}=${state}`,
        session
      ].filter(Boolean).join("; ");
      return fetch(`${authUrl}/${provider}/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`, {
        headers: { cookie: cookies },
        redirect: "manual"
      });
    };
    const sessionCookie = (response: Response) => {
      const cookies = response.headers.getSetCookie();
      const session = cookies.find((cookie) => cookie.startsWith("fieldnotes_session="));
      assert.ok(session);
      return session.split(";")[0];
    };
    const me = async (cookie: string) => {
      const response = await fetch(`${authUrl}/me`, { headers: { cookie } });
      assert.equal(response.status, 200);
      return (await response.json() as { user: { id: string; email: string; linkedAccounts: { google: boolean; github: boolean; password: boolean } } }).user;
    };
    const passwordAccount = await database.user.create({
      data: {
        email: existingEmail,
        name: "Existing Password Reporter",
        username: `exist_${fixture.replace(/-/g, "").slice(0, 20)}`,
        emailVerified: true
      },
      select: { id: true, email: true }
    });

    const googleSignup = await callback("google", "google-created");
    assert.equal(googleSignup.status, 302);
    const googleSession = sessionCookie(googleSignup);
    const googleUser = await me(googleSession);
    assert.equal(googleUser.email, googleEmail);
    assert.deepEqual(googleUser.linkedAccounts, { google: true, github: false, ieee: false, password: false });
    const googlePassword = "Google-account-password-456";
    assert.equal((await fetch(`${authUrl}/add-password`, {
      method: "POST",
      headers: { cookie: googleSession, "content-type": "application/json" },
      body: JSON.stringify({ password: googlePassword, confirmation: googlePassword })
    })).status, 200);
    assert.equal((await database.user.count({ where: { email: googleEmail } })), 1);
    const googlePasswordLogin = await fetch(`${authUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: googleEmail.toUpperCase(), password: googlePassword })
    });
    assert.equal(googlePasswordLogin.status, 200);
    const googlePasswordUser = await me(sessionCookie(googlePasswordLogin));
    assert.equal(googlePasswordUser.id, googleUser.id);
    assert.equal(googlePasswordUser.linkedAccounts.password, true);
    const googleRepeatLogin = await callback("google", "google-created");
    assert.equal(googleRepeatLogin.status, 302);
    assert.equal((await me(sessionCookie(googleRepeatLogin))).id, googleUser.id);
    assert.equal(await database.user.count({ where: { email: googleEmail } }), 1);

    const githubSignup = await callback("github", "github-created");
    assert.equal(githubSignup.status, 302);
    const githubSession = sessionCookie(githubSignup);
    const githubUser = await me(githubSession);
    assert.equal(githubUser.email, githubEmail);
    assert.deepEqual(githubUser.linkedAccounts, { google: false, github: true, ieee: false, password: false });
    const githubPassword = "GitHub-account-password-789";
    assert.equal((await fetch(`${authUrl}/add-password`, {
      method: "POST",
      headers: { cookie: githubSession, "content-type": "application/json" },
      body: JSON.stringify({ password: githubPassword, confirmation: githubPassword })
    })).status, 200);
    const githubPasswordLogin = await fetch(`${authUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: githubEmail, password: githubPassword })
    });
    assert.equal(githubPasswordLogin.status, 200);
    assert.equal((await me(sessionCookie(githubPasswordLogin))).id, githubUser.id);
    const githubRepeatLogin = await callback("github", "github-created");
    assert.equal(githubRepeatLogin.status, 302);
    assert.equal((await me(sessionCookie(githubRepeatLogin))).id, githubUser.id);
    assert.equal(await database.user.count({ where: { email: githubEmail } }), 1);

    const bothProviders = await callback("github", "github-linked-identity", "link", googleSession);
    assert.equal(bothProviders.status, 302);
    const linkedGoogleUser = await me(googleSession);
    assert.deepEqual(linkedGoogleUser.linkedAccounts, { google: true, github: true, ieee: false, password: true });
    assert.equal(await database.user.count({ where: { email: linkedGithubEmail } }), 0);

    const emailCollision = await callback("google", "google-email-conflict");
    assert.equal(emailCollision.status, 409);
    const existingAccount = await database.user.findUniqueOrThrow({ where: { id: passwordAccount.id } });
    assert.equal(existingAccount.googleSubject, null);
    assert.equal(existingAccount.githubSubject, null);
    assert.equal(await database.user.count({ where: { email: existingEmail } }), 1);

    const existingAccountSessionResponse = await fetch(`${baseUrl}/test/session/${passwordAccount.id}`);
    const existingAccountSession = sessionCookie(existingAccountSessionResponse);
    const googleTransfer = await callback("google", "google-created", "link", existingAccountSession);
    assert.equal(googleTransfer.status, 409);
    const githubTransfer = await callback("github", "github-created", "link", existingAccountSession);
    assert.equal(githubTransfer.status, 302);
    assert.match(githubTransfer.headers.get("location") || "", /oauthError=github_conflict/);
    const githubReplacement = await callback("github", "github-replacement", "link", githubSession);
    assert.equal(githubReplacement.status, 302);
    assert.match(githubReplacement.headers.get("location") || "", /oauthError=github_conflict/);
    const googleReplacement = await callback("google", "google-replacement", "link", googleSession);
    assert.equal(googleReplacement.status, 409);

    const unchangedGoogleUser = await database.user.findUniqueOrThrow({ where: { id: googleUser.id } });
    const unchangedGitHubUser = await database.user.findUniqueOrThrow({ where: { id: githubUser.id } });
    const unchangedPasswordAccount = await database.user.findUniqueOrThrow({ where: { id: passwordAccount.id } });
    assert.equal(unchangedGoogleUser.googleSubject, googleSubject);
    assert.equal(unchangedGoogleUser.githubSubject, linkedGithubSubject);
    assert.equal(unchangedGitHubUser.githubSubject, githubSubject);
    assert.equal(unchangedPasswordAccount.googleSubject, null);
    assert.equal(unchangedPasswordAccount.githubSubject, null);

    const existingLogin = await fetch(`${authUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: existingEmail, password: "not-the-password" })
    });
    assert.equal(existingLogin.status, 401);
    assert.match(await existingLogin.text(), /Email or password is incorrect/);
  } finally {
    const cleanupEmails = [
      existingEmail,
      googleEmail,
      githubEmail,
      linkedGithubEmail,
      `google-replacement-${fixture}@gmail.com`,
      `github-replacement-${fixture}@gmail.com`
    ];
    await database.user.deleteMany({ where: { email: { in: cleanupEmails } } });
    globalThis.fetch = originalFetch;
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await database.$disconnect();
  }
});
