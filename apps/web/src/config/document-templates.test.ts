import assert from "node:assert/strict";
import test from "node:test";
import { DOCUMENT_TEMPLATES } from "./document-templates";
import { documentMetadataEntries } from "../lib/content-sanitizer";

test("all document templates provide unique, instruction-free starter structures", () => {
  assert.equal(DOCUMENT_TEMPLATES.length, 19);

  for (const template of DOCUMENT_TEMPLATES) {
    assert.ok(template.sections?.length, `${template.id} should define sections`);
    assert.equal(new Set(template.sections.map(({ id }) => id)).size, template.sections.length);
    assert.match(template.starterBody, /^<h[23]>/);
    assert.doesNotMatch(template.starterBody, /<p\b/i);
    assert.equal(template.guidance?.length, template.sections.filter(({ guidance }) => guidance).length);
    assert.ok(template.sections.every(({ required }) => !required), `${template.id} sections are recommendations`);
    assert.ok(Object.values(template.metadata).every((value) => Array.isArray(value) ? value.length === 0 : value === ""));
  }
});

test("public metadata display omits sanitized empty values and preserves keyword lists", () => {
  assert.deepEqual(documentMetadataEntries({ abstract: " ", keywords: ["water", "policy"] }), [
    ["keywords", "water, policy"]
  ]);
});

test("template guidance preserves every instruction paragraph outside the starter body", () => {
  const interview = DOCUMENT_TEMPLATES.find(({ id }) => id === "interview");
  assert.ok(interview);
  assert.ok(interview.guidance?.some(({ text }) => text.includes("Opening question") && text.includes("Edited answer")));
  assert.doesNotMatch(interview.starterBody, /Opening question|Edited answer/);
});
