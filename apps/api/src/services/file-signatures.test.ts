import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesFileSignature } from "./file-signatures";

test("image uploads require the matching raster file signature", () => {
  assert.equal(matchesFileSignature("image/png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), true);
  assert.equal(matchesFileSignature("image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0x00])), true);
  assert.equal(matchesFileSignature("image/webp", Buffer.from("RIFFxxxxWEBP")), true);
  assert.equal(matchesFileSignature("image/png", Buffer.from("<svg onload=alert(1)>")), false);
  assert.equal(matchesFileSignature("image/jpeg", Buffer.from([0x89, 0x50, 0x4e, 0x47])), false);
});

test("text and RTF uploads reject binary or mismatched content", () => {
  assert.equal(matchesFileSignature("text/markdown", Buffer.from("# Research\nEvidence")), true);
  assert.equal(matchesFileSignature("text/html", Buffer.from("<article>Text</article>")), true);
  assert.equal(matchesFileSignature("text/plain", Buffer.from([0x66, 0x6f, 0x00, 0x6f])), false);
  assert.equal(matchesFileSignature("application/rtf", Buffer.from("{\\rtf1 evidence}")), true);
  assert.equal(matchesFileSignature("application/rtf", Buffer.from("<html>evidence</html>")), false);
});

test("OOXML uploads must identify the expected document type", () => {
  const docx = Buffer.from("PK [Content_Types].xml word/document.xml");
  const pptx = Buffer.from("PK [Content_Types].xml ppt/presentation.xml");
  assert.equal(matchesFileSignature("application/vnd.openxmlformats-officedocument.wordprocessingml.document", docx), true);
  assert.equal(matchesFileSignature("application/vnd.openxmlformats-officedocument.presentationml.presentation", pptx), true);
  assert.equal(matchesFileSignature("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx), false);
});
