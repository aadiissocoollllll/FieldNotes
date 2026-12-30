import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import express from "express";
import test from "node:test";

const testDatabaseUrl = process.env.AUTH_TEST_DATABASE_URL;
const testRedisUrl = process.env.AUTH_TEST_REDIS_URL;

test("support tickets enforce requester and support-agent access and persist replies", {
  skip: !testDatabaseUrl || !testRedisUrl
}, async () => {
  const fixture = randomUUID().replaceAll("-", "");
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL = testDatabaseUrl!;
  process.env.REDIS_URL = testRedisUrl!;
  process.env.JWT_SECRET = "support-integration-jwt-secret-long-enough";
  process.env.SESSION_SECRET = "support-integration-session-secret-long-enough";
  process.env.ENCRYPTION_KEY = Buffer.alloc(32, 9).toString("base64");
  process.env.APP_URL = "http://localhost:3000";
  process.env.WEB_ORIGIN = "http://localhost:3000";
  process.env.SUPPORT_EMAIL = "support@example.invalid";
  process.env.SUPPORT_STAFF_EMAILS = "support-agent@example.invalid";
  process.env.SMTP_HOST = "";
  process.env.SMTP_USER = "";
  process.env.SMTP_PASSWORD = "";
  process.env.SMTP_FROM = "";
  process.env.RESEND_API_KEY = "";

  const [{ database }, { issueSession }, { supportRoutes }, { errorHandler }, { closeQueues }, { closeAuthRateLimit }] = await Promise.all([
    import("../config/database"),
    import("../middleware/authenticate"),
    import("./support.routes"),
    import("../middleware/errors"),
    import("../config/queue"),
    import("../config/auth-rate-limit")
  ]);
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.post("/__test/session/:userId", async (request, response, next) => {
    try {
      await issueSession(request.params.userId, response);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });
  app.use("/api/v1/support", supportRoutes);
  app.use(errorHandler);
  const server = app.listen(0);
  let requesterId = "";
  let otherUserId = "";
  let agentId = "";

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const origin = `http://127.0.0.1:${address.port}`;
    const request = (path: string, method: string, body?: object, cookie?: string) => fetch(`${origin}${path}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(cookie ? { cookie } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const requester = await database.user.create({
      data: { email: `requester-${fixture}@example.invalid`, username: `requester_${fixture.slice(0, 20)}`, name: "Ticket Requester", emailVerified: true }
    });
    requesterId = requester.id;
    const otherUser = await database.user.create({
      data: { email: `other-${fixture}@example.invalid`, username: `other_${fixture.slice(0, 20)}`, name: "Other User", emailVerified: true }
    });
    otherUserId = otherUser.id;
    const agent = await database.user.create({
      data: { email: "support-agent@example.invalid", username: `support_${fixture.slice(0, 20)}`, name: "Support Agent", emailVerified: true }
    });
    agentId = agent.id;

    async function sessionFor(userId: string): Promise<string> {
      const response = await request(`/__test/session/${userId}`, "POST");
      assert.equal(response.status, 204);
      const cookie = response.headers.get("set-cookie")?.split(";")[0];
      assert.ok(cookie);
      return cookie;
    }
    const requesterCookie = await sessionFor(requester.id);
    const otherCookie = await sessionFor(otherUser.id);
    const agentCookie = await sessionFor(agent.id);

    const created = await request("/api/v1/support/tickets", "POST", {
      category: "TECHNICAL_ISSUE",
      subject: "Editor does not save",
      message: "The editor shows an error after I press save."
    }, requesterCookie);
    assert.equal(created.status, 201);
    const createdBody = await created.json() as { ticket: { id: string; reference: string; status: string; emailNotifications: { status: string }[] }; supportAvailable: boolean };
    assert.match(createdBody.ticket.reference, /^TH-[A-F0-9]{12}$/);
    assert.equal(createdBody.ticket.status, "OPEN");
    assert.equal(createdBody.supportAvailable, true);
    assert.ok(createdBody.ticket.emailNotifications.every(({ status }) => status === "BLOCKED"));

    const requesterList = await request("/api/v1/support/tickets", "GET", undefined, requesterCookie);
    assert.equal((await requesterList.json() as { tickets: unknown[] }).tickets.length, 1);
    assert.equal((await request(`/api/v1/support/tickets/${createdBody.ticket.id}`, "GET", undefined, otherCookie)).status, 404);
    const agentList = await request("/api/v1/support/tickets", "GET", undefined, agentCookie);
    const agentListBody = await agentList.json() as { tickets: { id: string }[]; supportAgent: boolean };
    assert.equal(agentListBody.supportAgent, true);
    assert.ok(agentListBody.tickets.some(({ id }) => id === createdBody.ticket.id));

    const agentReply = await request(`/api/v1/support/tickets/${createdBody.ticket.id}/messages`, "POST", {
      message: "Please confirm whether the issue occurs after reloading."
    }, agentCookie);
    assert.equal(agentReply.status, 201);
    assert.equal((await agentReply.json() as { status: string }).status, "WAITING_ON_USER");

    const requesterReply = await request(`/api/v1/support/tickets/${createdBody.ticket.id}/messages`, "POST", {
      message: "I confirmed it also occurs after reloading."
    }, requesterCookie);
    assert.equal(requesterReply.status, 201);
    assert.equal((await requesterReply.json() as { status: string }).status, "OPEN");
    assert.equal((await request(`/api/v1/support/tickets/${createdBody.ticket.id}/status`, "PATCH", { status: "RESOLVED" }, requesterCookie)).status, 404);

    const resolved = await request(`/api/v1/support/tickets/${createdBody.ticket.id}/status`, "PATCH", { status: "RESOLVED" }, agentCookie);
    assert.equal(resolved.status, 200);
    const closed = await request(`/api/v1/support/tickets/${createdBody.ticket.id}/status`, "PATCH", { status: "CLOSED" }, agentCookie);
    assert.equal(closed.status, 200);
    const replyToClosed = await request(`/api/v1/support/tickets/${createdBody.ticket.id}/messages`, "POST", { message: "One more question." }, requesterCookie);
    assert.equal(replyToClosed.status, 409);

    const details = await request(`/api/v1/support/tickets/${createdBody.ticket.id}`, "GET", undefined, requesterCookie);
    const detailBody = await details.json() as { ticket: { status: string; messages: { body: string }[]; subject: string } };
    assert.equal(detailBody.ticket.status, "CLOSED");
    assert.equal(detailBody.ticket.subject, "Editor does not save");
    assert.equal(detailBody.ticket.messages.length, 3);
    assert.equal(detailBody.ticket.messages[0].body, "The editor shows an error after I press save.");
    assert.equal(await database.supportTicketEmail.count({ where: { ticketId: createdBody.ticket.id, status: "BLOCKED" } }), 6);
    const notificationStatuses = await database.supportTicketEmail.findMany({
      where: { ticketId: createdBody.ticket.id },
      select: { ticketStatus: true }
    });
    assert.deepEqual(
      notificationStatuses.map(({ ticketStatus }) => ticketStatus).sort(),
      ["CLOSED", "OPEN", "OPEN", "OPEN", "RESOLVED", "WAITING_ON_USER"].sort()
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    const userIds = [requesterId, otherUserId, agentId].filter(Boolean);
    if (userIds.length > 0) await database.user.deleteMany({ where: { id: { in: userIds } } });
    await Promise.all([database.$disconnect(), closeQueues(), closeAuthRateLimit()]);
  }
});
