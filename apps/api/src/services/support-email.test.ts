import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ||= "postgresql://thanatos:test@localhost:5432/thanatos_test";
process.env.JWT_SECRET ||= "test-jwt-secret-that-is-long-enough-123";
process.env.SESSION_SECRET ||= "test-session-secret-that-is-long-enough-123";
process.env.ENCRYPTION_KEY ||= Buffer.alloc(32, 3).toString("base64");

test("support notification template escapes submitted content and preserves the ticket reference", async () => {
  const { supportTicketEmailTemplate } = await import("./auth-email");
  const template = supportTicketEmailTemplate({
    kind: "REQUESTER_REPLIED",
    reference: "TH-ABC123",
    category: "TECHNICAL_ISSUE",
    subject: "Editor\r\nBcc: attacker@example.invalid <script>alert(1)</script>",
    requesterName: "A. Researcher",
    requesterEmail: "researcher@example.invalid",
    message: "Please inspect <img src=x onerror=alert(1)>.\nIt happens on save.",
    actorName: "A. Researcher",
    status: "OPEN",
    ticketUrl: "https://thanatos.example.invalid/support/tickets/123"
  });

  assert.match(template.subject, /TH-ABC123/);
  assert.doesNotMatch(template.subject, /[\r\n]/);
  assert.match(template.text, /Subject: Editor Bcc: attacker@example\.invalid <script>alert\(1\)<\/script>/);
  assert.match(template.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(template.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(template.html, /<script>|<img src=x/);
});
