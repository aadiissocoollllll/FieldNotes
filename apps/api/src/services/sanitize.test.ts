import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeArticleBody } from "./sanitize";

test("preserves allowed rich text and forces safe link attributes", () => {
  const sanitized = sanitizeArticleBody(
    '<p><strong>Evidence</strong> <a href="https://example.com" target="_self" rel="opener">source</a></p>'
  );

  assert.match(
    sanitized,
    /<p><strong>Evidence<\/strong> <a href="https:\/\/example\.com" target="_blank" rel="noreferrer">source<\/a><\/p>/
  );
});

test("removes executable content, event handlers, and unsafe URL schemes", () => {
  const sanitized = sanitizeArticleBody(
    '<script>alert(1)</script><a href="java&#x73;cript:alert(1)" onclick="alert(1)">unsafe</a><img src="data:image/svg+xml,unsafe">'
  );

  assert.doesNotMatch(sanitized, /<script|onclick|javascript:|data:image/i);
  assert.match(sanitized, /<a(?:\s[^>]*)?>unsafe<\/a>/);
});
