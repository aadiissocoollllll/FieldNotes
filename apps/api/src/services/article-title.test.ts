import assert from "node:assert/strict";
import test from "node:test";
import { articleSlugBase, articleTitleSchema, hasArticleTitle } from "./article-title.js";

test("article titles may be blank while a draft is being written", () => {
  assert.equal(articleTitleSchema.parse(""), "");
  assert.equal(articleTitleSchema.parse("  A working title  "), "A working title");
  assert.throws(() => articleTitleSchema.parse("x".repeat(241)));
});

test("blank article titles still produce a stable non-empty slug base", () => {
  assert.equal(articleSlugBase(""), "untitled");
  assert.equal(articleSlugBase(" Field Notes "), "field-notes");
});

test("publishing requires a real, non-placeholder headline", () => {
  assert.equal(hasArticleTitle(""), false);
  assert.equal(hasArticleTitle("Untitled investigation"), false);
  assert.equal(hasArticleTitle("A real headline"), true);
});
