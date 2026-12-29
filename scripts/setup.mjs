import { randomBytes } from "node:crypto";
import { access, readFile, writeFile } from "node:fs/promises";

try {
  await access(".env");
  console.log("A .env file already exists; it was left unchanged.");
} catch {
  const template = await readFile(".env.example", "utf8");
  const configured = template
    .replace("replace-with-a-long-random-secret", randomBytes(48).toString("base64url"))
    .replace("replace-with-a-32-byte-base64-key", randomBytes(32).toString("base64"));
  await writeFile(".env", configured, { mode: 0o600, flag: "wx" });
  console.log("Created a private local .env with fresh signing and encryption keys.");
}

try {
  await access("apps/web/.env.local");
  console.log("A web local environment file already exists; it was left unchanged.");
} catch {
  const template = await readFile("apps/web/.env.example", "utf8");
  await writeFile("apps/web/.env.local", template, { mode: 0o600, flag: "wx" });
  console.log("Created apps/web/.env.local from the public frontend template.");
}
