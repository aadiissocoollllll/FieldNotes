import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("public homepage renders and switches theme", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Independent journalism/i })).toBeVisible();
  await page.getByRole("button", { name: /Switch to dark theme|Switch to light theme/i }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", /dark|light/);
});

test("public discovery routes render", async ({ page }) => {
  await page.goto("/discover");
  await expect(page).toHaveURL(/\/discover$/);
  await page.goto("/disciplines");
  await expect(page.getByRole("heading", { name: /Follow knowledge/i })).toBeVisible();
  await page.goto("/search");
  await expect(page.getByRole("heading", { name: /Follow a question/i })).toBeVisible();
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
