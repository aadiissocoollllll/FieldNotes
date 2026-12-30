import { expect, test, type Page } from "@playwright/test";

const user = {
  id: "requester-1",
  name: "A. Researcher",
  username: "researcher",
  email: "researcher@example.com",
  avatarUrl: null,
  bio: ""
};

const ticketId = "d480b50d-e87b-4b6d-8e7e-7817ea2d9ccd";

async function signIn(page: Page) {
  await page.context().addCookies([{
    name: "fieldnotes_session",
    value: "e2e-session",
    url: "http://127.0.0.1:3000"
  }]);
  await page.route("**/auth/me", (route) => route.fulfill({ status: 200, json: { user } }));
}

function makeTicket(messages: { id: string; authorId: string; authorRole: "REQUESTER" | "SUPPORT"; authorName: string; body: string; createdAt: string }[]) {
  return {
    id: ticketId,
    reference: "TH-ABC123DEF456",
    category: "TECHNICAL_ISSUE",
    subject: "Editor does not save",
    status: "OPEN",
    createdAt: "2026-12-30T10:00:00.000Z",
    updatedAt: "2026-12-30T10:00:00.000Z",
    closedAt: null,
    requester: { id: user.id, name: user.name, username: user.username },
    messages,
    emailNotifications: [{
      id: "notification-1",
      kind: "REQUESTER_TICKET_RECEIVED",
      status: "BLOCKED",
      sentAt: null,
      lastError: "SUPPORT_EMAIL is not configured."
    }]
  };
}

test("requesters can open a ticket, see blocked email, and reply in its conversation", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Support workflow is covered once in desktop Chromium.");
  await signIn(page);

  let messages = [{
    id: "message-1",
    authorId: user.id,
    authorRole: "REQUESTER" as const,
    authorName: user.name,
    body: "The editor shows an error after I press save.",
    createdAt: "2026-12-30T10:00:00.000Z"
  }];
  await page.route("**/support/tickets", async (route) => {
    if (route.request().method() === "POST") {
      return route.fulfill({ status: 201, json: { ticket: { id: ticketId }, supportAgent: false, supportAvailable: true } });
    }
    return route.fulfill({ status: 200, json: { tickets: [], supportAgent: false, supportAvailable: true } });
  });
  await page.route("**/support/tickets/*/messages", async (route) => {
    messages = [...messages, {
      id: "message-2",
      authorId: user.id,
      authorRole: "REQUESTER",
      authorName: user.name,
      body: route.request().postDataJSON().message,
      createdAt: "2026-12-30T10:05:00.000Z"
    }];
    return route.fulfill({ status: 201, json: { ticketId, status: "OPEN", message: "Reply added." } });
  });
  await page.route("**/support/tickets/*", (route) => route.fulfill({
    status: 200,
    json: { ticket: makeTicket(messages), supportAgent: false, supportAvailable: true }
  }));

  await page.goto("/support/new");
  await page.getByLabel("Subject").fill("Editor does not save");
  await page.getByLabel("What can we help with?").fill("The editor shows an error after I press save.");
  await page.getByRole("button", { name: /Submit support request/i }).click();
  await expect(page).toHaveURL(new RegExp(`/support/tickets/${ticketId}$`));
  await expect(page.getByRole("heading", { name: "Editor does not save" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Email notification delivery" })).toContainText("blocked");
  await expect(page.getByRole("region", { name: "Email notification delivery" })).toContainText("SUPPORT_EMAIL is not configured.");

  await page.getByLabel("Add a reply").fill("I confirmed it also occurs after reloading.");
  await page.getByRole("button", { name: /Send reply/i }).click();
  await expect(page.getByText("Your reply was added to this ticket.")).toBeVisible();
  await expect(page.getByText("I confirmed it also occurs after reloading.")).toBeVisible();
});

test("support agents can update a ticket status", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Support workflow is covered once in desktop Chromium.");
  await signIn(page);

  let status = "OPEN";
  await page.route("**/support/tickets/*/status", async (route) => {
    status = route.request().postDataJSON().status;
    return route.fulfill({ status: 200, json: { supportAgent: true, supportAvailable: true, ticket: { ...makeTicket([]), status } } });
  });
  await page.route("**/support/tickets/*", (route) => route.fulfill({
    status: 200,
    json: {
      ticket: { ...makeTicket([]), status, requester: { id: user.id, name: user.name, username: user.username, email: user.email } },
      supportAgent: true,
      supportAvailable: true
    }
  }));

  await page.goto(`/support/tickets/${ticketId}`);
  await page.getByLabel("Ticket status").selectOption("RESOLVED");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByText("Ticket status updated.")).toBeVisible();
  await expect(page.locator(".status-pill")).toContainText("RESOLVED");
});
