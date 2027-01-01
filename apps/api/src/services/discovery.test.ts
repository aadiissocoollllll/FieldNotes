import assert from "node:assert/strict";
import test from "node:test";
import { ArticleFormat, ArticleStatus, ContentType, ContentVisibility, EditorialSection } from "../generated/prisma/client";
import { EDITORIAL_CONTENT_TYPES, RESEARCH_CONTENT_TYPES, buildPublicArticleWhere } from "./discovery";

test("public article queries include direct publication and exclude drafts and private content", () => {
  const where = buildPublicArticleWhere({});
  assert.equal(where.status, ArticleStatus.PUBLISHED);
  assert.equal(where.visibility, ContentVisibility.PUBLIC);
});

test("public article queries filter by first-class content type", () => {
  const where = buildPublicArticleWhere({ contentType: ContentType.RESEARCH_PAPER });
  assert.equal(where.contentType, ContentType.RESEARCH_PAPER);
});

test("research and editorial feed groups include their supported document types", () => {
  assert.ok(RESEARCH_CONTENT_TYPES.includes(ContentType.RESEARCH_NOTE));
  assert.ok(RESEARCH_CONTENT_TYPES.includes(ContentType.WORKING_PAPER));
  assert.ok(EDITORIAL_CONTENT_TYPES.includes(ContentType.INVESTIGATION));
  assert.ok(EDITORIAL_CONTENT_TYPES.includes(ContentType.INTERVIEW));
});

test("discovery applies section, format, topic, publication, author, and text filters together", () => {
  const where = buildPublicArticleWhere({
    q: "water",
    section: EditorialSection.ENGINEERING,
    format: ArticleFormat.TECHNICAL_EXPLAINER,
    topic: "water-quality",
    publication: "field-record",
    author: "reporter_one"
  });
  assert.equal(where.status, ArticleStatus.PUBLISHED);
  assert.deepEqual(where.section, EditorialSection.ENGINEERING);
  assert.deepEqual(where.format, ArticleFormat.TECHNICAL_EXPLAINER);
  assert.deepEqual(where.topics, { some: { topic: { slug: "water-quality" } } });
  assert.deepEqual(where.publication, { slug: "field-record" });
  assert.deepEqual(where.author, { username: "reporter_one" });
  assert.deepEqual(where.OR, [
    { title: { contains: "water", mode: "insensitive" } },
    { subtitle: { contains: "water", mode: "insensitive" } },
    { excerpt: { contains: "water", mode: "insensitive" } }
  ]);
});

test("relative date filtering produces a bounded published-at cutoff", () => {
  const before = Date.now();
  const where = buildPublicArticleWhere({ since: "7d" });
  const after = Date.now();
  const filter = where.publishedAt;
  if (!filter || filter instanceof Date || typeof filter === "string" || !("gte" in filter)) {
    assert.fail("Expected a lower date bound for the published-at filter");
  }
  const bound = filter.gte;
  if (typeof bound !== "string" && !(bound instanceof Date)) assert.fail("Expected a concrete date bound");
  const cutoff = bound instanceof Date ? bound : new Date(bound);
  assert.ok(cutoff.getTime() >= before - 7 * 24 * 60 * 60 * 1000);
  assert.ok(cutoff.getTime() <= after - 7 * 24 * 60 * 60 * 1000);
});
