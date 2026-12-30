import { createHmac, hkdfSync } from "node:crypto";
import { env } from "../config/env";

const indexKey = Buffer.from(hkdfSync(
  "sha256",
  Buffer.from(env.ENCRYPTION_KEY, "base64"),
  Buffer.from("fieldnotes-document-search"),
  Buffer.from("blind-index-v1"),
  32
));

export function documentSearchWords(value: string): string[] {
  return [...new Set(value.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [])].slice(0, 12);
}

export function documentSearchTokens(value: string): string[] {
  return documentSearchWords(value).map((word) => createHmac("sha256", indexKey).update(word, "utf8").digest("hex"));
}
