import assert from "node:assert/strict";
import { test } from "node:test";
import { verifiedPrimaryGitHubEmail, type GitHubEmail } from "./github-identity";

test("GitHub identity requires its verified primary email", () => {
  const emails: GitHubEmail[] = [
    { email: "other@example.com", verified: true, primary: false },
    { email: "unverified@example.com", verified: false, primary: true },
    { email: "  Primary@Example.com ", verified: true, primary: true }
  ];
  assert.equal(verifiedPrimaryGitHubEmail(emails), "primary@example.com");
});

test("GitHub identity rejects verified secondary email fallback", () => {
  assert.equal(
    verifiedPrimaryGitHubEmail([{ email: "secondary@example.com", verified: true, primary: false }]),
    null
  );
});
