import { expect, test } from "@playwright/test";

test("registration validates matching passwords and reports verification delivery errors", async ({ page }) => {
  let registrationBody: Record<string, unknown> | undefined;
  await page.route("**/auth/me", (route) => route.fulfill({ status: 401, json: { error: "Authentication required" } }));
  await page.route("**/auth/providers", (route) => route.fulfill({
    status: 200,
    json: { google: false, github: false, ieee: false }
  }));
  await page.route("**/auth/register", async (route) => {
    registrationBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 503,
      json: { error: "Your account was created, but the verification email could not be sent. Try resending it or contact support." }
    });
  });

  await page.goto("/signin?create=1");
  await page.getByLabel("Full name").fill("Gmail Signup Reporter");
  await page.getByLabel("Email address").fill("thanatos.signup.test@gmail.com");
  await page.getByLabel("Password", { exact: true }).fill("Gmail-signup-password-456");
  await page.getByLabel("Confirm password").fill("Different-password-789");
  await page.locator("#auth-agree-terms").check();
  await page.getByRole("button", { name: "Create your account" }).click();
  await expect(page.locator(".notice-error[role='alert']")).toContainText("Passwords do not match.");
  expect(registrationBody).toBeUndefined();

  await page.getByLabel("Confirm password").fill("Gmail-signup-password-456");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await page.getByRole("button", { name: "Create your account" }).click();
  await expect(page.locator(".notice-error[role='alert']")).toContainText(/account was created, but the verification email could not be sent/i);
  expect(registrationBody).toMatchObject({
    email: "thanatos.signup.test@gmail.com",
    acceptedTerms: true,
    password: "Gmail-signup-password-456"
  });
});

test("OAuth account can add a password from account security settings", async ({ page }) => {
  let passwordAdded = false;
  let addPasswordBody: Record<string, unknown> | undefined;
  const account = {
    id: "oauth-settings-user",
    name: "OAuth Reporter",
    username: "oauth_reporter",
    email: "oauth.reporter@gmail.com",
    avatarUrl: null,
    coverUrl: null,
    bio: "",
    linkedAccounts: { google: true, github: false, ieee: false, password: false }
  };
  await page.route("**/api/v1/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/auth/me")) {
      return route.fulfill({
        status: 200,
        json: { user: { ...account, linkedAccounts: { ...account.linkedAccounts, password: passwordAdded } } }
      });
    }
    if (pathname.endsWith("/auth/sessions")) return route.fulfill({ status: 200, json: { sessions: [] } });
    if (pathname.endsWith("/auth/account/export")) return route.fulfill({ status: 200, json: { exports: [] } });
    if (pathname.endsWith("/auth/account/deletion-request")) return route.fulfill({ status: 200, json: { request: null } });
    if (pathname.endsWith("/publications")) return route.fulfill({ status: 200, json: { publications: [] } });
    if (pathname.endsWith("/auth/add-password")) {
      addPasswordBody = route.request().postDataJSON() as Record<string, unknown>;
      passwordAdded = true;
      return route.fulfill({ status: 200, json: { message: "Password added. You can now sign in with your email and password." } });
    }
    return route.fulfill({ status: 200, json: {} });
  });

  await page.context().addCookies([{
    name: "fieldnotes_session",
    value: "e2e-session",
    url: "http://127.0.0.1:3000"
  }]);
  await page.goto("/settings/security");
  await expect(page.getByRole("heading", { name: "Add password" })).toBeVisible();
  await page.getByLabel("New password", { exact: true }).fill("OAuth-account-password-456");
  await page.getByLabel("Confirm new password", { exact: true }).fill("Different-password-789");
  await page.getByRole("button", { name: "Add password" }).click();
  await expect(page.locator(".notice-error[role='alert']")).toContainText("Passwords do not match.");
  expect(addPasswordBody).toBeUndefined();

  await page.getByLabel("Confirm new password", { exact: true }).fill("OAuth-account-password-456");
  await page.getByRole("button", { name: "Show passwords" }).click();
  await expect(page.getByLabel("New password", { exact: true })).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Add password" }).click();
  await expect(page.getByRole("heading", { name: "Change password" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Add password" })).toHaveCount(0);
  expect(addPasswordBody).toEqual({
    password: "OAuth-account-password-456",
    confirmation: "OAuth-account-password-456"
  });
});

test("existing password accounts can sign in without registration terms", async ({ page }) => {
  let loggedIn = false;
  let loginBody: Record<string, unknown> | undefined;
  const user = {
    id: "password-user",
    name: "Password Reporter",
    username: "password_reporter",
    email: "password.reporter@gmail.com",
    avatarUrl: null,
    bio: ""
  };
  await page.route("**/auth/providers", (route) => route.fulfill({
    status: 200,
    json: { google: false, github: false, ieee: false }
  }));
  await page.route("**/auth/me", (route) => route.fulfill(loggedIn
    ? { status: 200, json: { user } }
    : { status: 401, json: { error: "Authentication required" } }));
  await page.route("**/auth/login", async (route) => {
    loginBody = route.request().postDataJSON() as Record<string, unknown>;
    loggedIn = true;
    await page.context().addCookies([{
      name: "fieldnotes_session",
      value: "e2e-password-session",
      url: "http://127.0.0.1:3000"
    }]);
    await route.fulfill({ status: 200, json: { user } });
  });

  await page.goto("/signin");
  await expect(page.locator("#auth-agree-terms")).toHaveCount(0);
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("Existing-password-456");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: /Welcome back, Password Reporter/i })).toBeVisible();
  expect(loginBody).toEqual({ email: user.email, password: "Existing-password-456" });
});
