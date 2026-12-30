const aliasesWithVerifyFullBehavior = new Set(["prefer", "require", "verify-ca"]);

export function withExplicitPostgresSslMode(connectionString: string): string {
  const url = new URL(connectionString);
  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") return connectionString;

  const sslMode = url.searchParams.get("sslmode")?.toLowerCase();
  if (!sslMode || !aliasesWithVerifyFullBehavior.has(sslMode)) return connectionString;

  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}
