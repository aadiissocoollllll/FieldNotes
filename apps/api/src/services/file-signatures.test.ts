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
