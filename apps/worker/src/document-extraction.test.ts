import assert from "node:assert/strict";
import { test } from "node:test";
import { extractDocumentText } from "./document-extraction";

test("extracts searchable text from Markdown and CSV buffers", async () => {
  const markdown = await extractDocumentText(Buffer.from("# Methods\n\nA transparent research record."), "text/markdown");
  const csv = await extractDocumentText(Buffer.from("year,value\n2025,42"), "text/csv");
  assert.match(markdown.text, /transparent research record/);
  assert.match(csv.text, /2025/);
  assert.match(csv.text, /42/);
});

test("extracts plain-text uploads without relying on a file extension", async () => {
  const extracted = await extractDocumentText(Buffer.from("Plain research notes."), "text/plain");
  assert.equal(extracted.text, "Plain research notes.");
  assert.equal(extracted.partial, false);
});

test("rejects document types outside the explicit extraction allowlist", async () => {
  await assert.rejects(extractDocumentText(Buffer.from("content"), "application/x-unknown"));
});
