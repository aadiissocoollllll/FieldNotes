import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeArticleBody, sanitizeArticleMetadata } from "./sanitize";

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

test("removes exact template placeholder paragraphs without deleting surrounding prose", () => {
  const sanitized = sanitizeArticleBody(
    "<h2>Position</h2><p>State the viewpoint clearly at the outset.</p><p>This is my authored position.</p>"
  );

  assert.doesNotMatch(sanitized, /State the viewpoint clearly at the outset/i);
  assert.match(sanitized, /This is my authored position/i);
  assert.match(sanitized, /<h2>Position<\/h2>/i);
});

test("preserves legitimate discussion of a placeholder phrase", () => {
  const sanitized = sanitizeArticleBody(
    "<p>The instruction “State the viewpoint clearly at the outset.” can be useful editorial advice.</p>"
  );

  assert.match(sanitized, /useful editorial advice/i);
});

test("cleans empty and placeholder structured metadata", () => {
  const metadata = sanitizeArticleMetadata({
    methodology: "Describe the methodology used.",
    findings: "",
    abstract: "A real abstract",
    keywords: ["", "public records", "Add keywords here"]
  });

  assert.deepEqual(metadata, {
    abstract: "A real abstract",
    keywords: ["public records"]
  });
});
