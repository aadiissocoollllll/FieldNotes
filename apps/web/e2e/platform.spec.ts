import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("public homepage renders and switches theme", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Research deeply/i })).toBeVisible();
  await page.getByRole("button", { name: /Switch to dark theme|Switch to light theme/i }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", /dark|light/);
});

test("public discovery routes render", async ({ page }) => {
  await page.goto("/discover");
  await expect(page).toHaveURL(/\/discover$/);
  await page.goto("/article");
  await expect(page).toHaveURL(/\/articles$/);
  await page.goto("/disciplines");
  await expect(page.getByRole("heading", { name: /Follow knowledge/i })).toBeVisible();
  await page.goto("/search");
  await expect(page.getByRole("heading", { name: /Follow a question/i })).toBeVisible();
});

test("documentation search and reference pages explain current workflows", async ({ page }) => {
  await page.goto("/documentation");
  await expect(page.getByRole("heading", { name: /Understand the work/i })).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search the documentation" });
  await search.fill("white paper");
  await expect(page.getByText("1 guide found")).toBeVisible();
  await expect(page.getByRole("link", { name: /Create and manage a typed white-paper draft/i })).toBeVisible();
  await search.fill("");
  await expect(page.getByText("Search by workflow, document type, or technical term.")).toBeVisible();

  await page.goto("/developers/api");
  await expect(page.getByRole("heading", { name: /current API, by route group/i })).toBeVisible();
  await expect(page.locator(".information-code-example code")).toContainText("curl --get");

  await page.goto("/developers/api/pagination");
  await expect(page.getByRole("heading", { name: "Pagination" })).toBeVisible();
  await expect(page.getByText(/pageSize 12/i)).toBeVisible();
  await expect(page.getByText(/pageSize accepts 1–50/i).first()).toBeVisible();

  await page.goto("/documentation/accounts");
  await expect(page.getByText(/creates an unverified account/i)).toBeVisible();
  await expect(page.getByText("Document version")).toHaveCount(0);

  await page.goto("/research-papers");
  await expect(page.getByRole("heading", { name: "Interpret publication status carefully" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Assess the record" })).toBeVisible();
});

test("recommended route aliases resolve", async ({ page }) => {
  for (const path of ["/explore", "/feed", "/library", "/dashboard", "/write", "/privacy", "/terms", "/contact", "/help"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBeLessThan(400);
  }
});

test("every footer link resolves to a non-error page", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.getByRole("contentinfo").getByRole("link").evaluateAll((links) =>
    [...new Set(links.map((link) => link.getAttribute("href")).filter((href): href is string => Boolean(href?.startsWith("/"))))]
  );
  for (const href of hrefs) {
    const response = await page.request.get(new URL(href, "http://127.0.0.1:3000").toString());
    expect(response.status(), `${href} should resolve`).toBeLessThan(400);
  }
});

test("mobile visitors can sign in without opening the navigation menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const signIn = page.getByRole("link", { name: "Sign in" }).first();
  await expect(signIn).toBeVisible();
  await signIn.click();
  await expect(page).toHaveURL(/\/signin$/);
  await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();
});

test("opening sign-in while authenticated keeps the session active", async ({ page }) => {
  let logoutRequests = 0;
  await page.route("**/auth/me", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ user: { id: "user-1", name: "A. Reporter", username: "reporter", email: "reporter@example.com", avatarUrl: null, bio: "" } })
  }));
  await page.route("**/auth/logout", (route) => {
    logoutRequests += 1;
    return route.fulfill({ status: 204 });
  });

  await page.goto("/signin");
  await expect(page.getByRole("heading", { name: /Welcome back, A\. Reporter/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Go to the home page/i })).toBeVisible();
  expect(logoutRequests).toBe(0);
});

test("a temporary auth check failure does not sign out an active account", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Session persistence is covered once in desktop Chromium.");
  let profileSaved = false;
  const user = {
    id: "user-1",
    name: "A. Reporter",
    username: "reporter",
    email: "reporter@example.com",
    avatarUrl: null,
    bio: "",
    profileVisibility: "PUBLIC",
    showEmail: false,
    emailNotifications: true,
    inAppNotifications: true,
    securityNotifications: true,
    searchIndexing: true,
    publicAuthorAttribution: true
  };
  await page.context().addCookies([{
    name: "fieldnotes_session",
    value: "e2e-session",
    url: "http://127.0.0.1:3000"
  }]);
  await page.route("**/auth/me", (route) => {
    if (route.request().method() === "PATCH") {
      profileSaved = true;
      return route.fulfill({ status: 200, json: { user } });
    }
    if (profileSaved) {
      return route.fulfill({ status: 503, json: { error: "Authentication service is temporarily unavailable." } });
    }
    return route.fulfill({ status: 200, json: { user } });
  });
  await page.route("**/auth/sessions", (route) => route.fulfill({ status: 200, json: { sessions: [] } }));
  await page.route("**/publications", (route) => route.fulfill({ status: 200, json: { publications: [] } }));
  await page.route("**/auth/account/export", (route) => route.fulfill({ status: 200, json: { exports: [] } }));
  await page.route("**/auth/account/deletion-request", (route) => route.fulfill({ status: 200, json: { request: null } }));

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Account settings for A. Reporter" })).toBeVisible();
  await page.getByRole("link", { name: "Account settings for A. Reporter" }).click();
  await expect(page.getByRole("heading", { name: /Profile & security/i })).toBeVisible();
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.locator(".settings-main .notice-error")).toContainText(/temporarily unavailable/i);
  await expect(page.getByRole("heading", { name: /Profile & security/i })).toBeVisible();
});

test("public discovery shows engagement controls", async ({ page }) => {
  await page.route("**/public/articles**", (route) => route.fulfill({
    status: 200,
    json: {
      articles: [{
        id: "article-1",
        title: "A public records investigation",
        subtitle: "",
        excerpt: "A report based on public evidence.",
        slug: "records-investigation",
        publishedAt: "2026-12-29T00:00:00.000Z",
        section: "INVESTIGATIONS",
        format: "INVESTIGATION",
        contentType: "INVESTIGATION",
        author: { name: "A. Reporter", username: "reporter", avatarUrl: null },
        publication: null,
        topics: [],
        coverImageId: null,
        _count: { likes: 4, reposts: 2, comments: 3 }
      }],
      pagination: { page: 1, pageSize: 12, total: 1, totalPages: 1 }
    }
  }));
  await page.goto("/discover");
  const card = page.locator(".story-card").filter({ hasText: "A public records investigation" });
  await expect(card.getByRole("button", { name: /Like 4/ })).toBeVisible();
  await expect(card.getByRole("link", { name: /Comments 3/ })).toBeVisible();
  await expect(card.getByRole("button", { name: /Repost 2/ })).toBeVisible();
});

test("authentication recovery screens render", async ({ page }) => {
  await page.goto("/signup");
  await expect(page).toHaveURL(/\/signin\?create=1/);
  await expect(page.getByRole("heading", { name: /Start your/i })).toBeVisible();
  await page.goto("/forgot-password");
  await expect(page.getByRole("heading", { name: /Reset your/i })).toBeVisible();
  await page.goto("/verify-email");
  await expect(page.getByRole("heading", { name: /Confirm your/i })).toBeVisible();
  await page.goto("/reset-password");
  await expect(page.getByRole("heading", { name: /Choose a new/i })).toBeVisible();
});

test("private route redirects an unauthenticated user", async ({ page }) => {
  await page.goto("/studio");
  await expect(page).toHaveURL(/\/signin/, { timeout: 10_000 });
});

test("documents route is private", async ({ page }) => {
  await page.goto("/studio/documents");
  await expect(page).toHaveURL(/\/signin/, { timeout: 10_000 });
});

test("white paper workspace filters its collection and starts a typed draft", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "The collection workflow is covered once in desktop Chromium.");
  const user = { id: "user-1", name: "A. Reporter", username: "reporter", email: "reporter@example.com", avatarUrl: null, bio: "" };
  let createdContentType = "";
  await page.context().addCookies([{
    name: "fieldnotes_session",
    value: "e2e-session",
    url: "http://127.0.0.1:3000"
  }]);
  await page.route("**/auth/me", (route) => route.fulfill({ status: 200, json: { user } }));
  await page.route("**/articles?contentType=WHITE_PAPER", (route) => route.fulfill({
    status: 200,
    json: {
      articles: [
        { id: "white-paper-1", slug: "research-brief", title: "Research brief", status: "DRAFT", contentType: "WHITE_PAPER", updatedAt: "2026-12-29T00:00:00.000Z", publication: null },
        { id: "archived-white-paper-1", slug: "archived-white-paper", title: "Archived record", status: "ARCHIVED", contentType: "WHITE_PAPER", updatedAt: "2026-12-28T00:00:00.000Z", publication: null }
      ]
    }
  }));
  await page.route("**/investigations", (route) => route.fulfill({ status: 200, json: { investigations: [] } }));
  await page.route("**/publications", (route) => route.fulfill({ status: 200, json: { publications: [] } }));
  await page.route("**/articles", async (route) => {
    if (route.request().method() === "POST") {
      createdContentType = route.request().postDataJSON().contentType;
      return route.fulfill({ status: 201, json: { article: { id: "created-article-id" } } });
    }
    return route.fulfill({ status: 200, json: { articles: [] } });
  });
  await page.route("**/research/projects", (route) => route.fulfill({ status: 200, json: { projects: [] } }));

  await page.goto("/studio/white-papers");
  await expect(page.getByRole("heading", { name: /White papers/i })).toBeVisible();
  await expect(page.getByText("Research brief")).toBeVisible();
  await expect(page.getByText("Archived record")).toBeVisible();
  await expect(page.getByText("Not a white paper")).toHaveCount(0);
  await page.getByLabel("Status").selectOption("ARCHIVED");
  await expect(page.getByText("Archived record")).toBeVisible();
  await expect(page.locator(".draft-list .draft-row")).toHaveCount(1);
  await expect(page.locator(".draft-list .draft-row").filter({ hasText: "Research brief" })).toHaveCount(0);
  await page.getByRole("link", { name: /Create White paper/i }).click();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator('select[name="contentType"]')).toHaveValue("WHITE_PAPER");
  await page.getByLabel("Working title").fill("New white paper");
  await page.getByRole("button", { name: /Start writing/i }).click();
  await expect(page).toHaveURL(/\/studio\/articles\/created-article-id$/);
  expect(createdContentType).toBe("WHITE_PAPER");
});

test("authenticated browser journey", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("mobile"), "Authenticated login is covered once in desktop Chromium; mobile public shell coverage remains active.");
  const email = process.env.FIELDNOTES_E2E_EMAIL;
  const password = process.env.FIELDNOTES_E2E_PASSWORD;
  test.skip(!email || !password, "Set FIELDNOTES_E2E_EMAIL and FIELDNOTES_E2E_PASSWORD for authenticated E2E.");

  await page.goto("/signin");
  await page.waitForTimeout(750);
  await page.getByLabel("Email address").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/studio/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: /Good morning|Good afternoon|Good evening/i })).toBeVisible();
  await page.goto("/studio/documents");
  await expect(page.getByRole("heading", { name: /Files tied/i })).toBeVisible();
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: /Recovery key/i })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept("e2e recovery passphrase"));
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export encrypted key/i }).click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  const backup = await readFile(downloadPath!, "utf8");
  expect(backup).toContain("FIELDNOTES-PRIVATE-KEY:");
  let importDialogCount = 0;
  page.on("dialog", (dialog) => {
    importDialogCount += 1;
    void dialog.accept(importDialogCount === 1 ? backup : "e2e recovery passphrase");
  });
  await page.getByRole("button", { name: /Import backup/i }).click();
  await expect(page.getByText(/Private-key backup imported/i)).toBeVisible();
});
