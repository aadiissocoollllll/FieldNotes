export const serverApiBase = process.env.FIELDNOTES_API_INTERNAL_URL
  || process.env.THANATOS_API_INTERNAL_URL
  || process.env.NEXT_PUBLIC_API_URL;
if (!serverApiBase) throw new Error("THANATOS_API_INTERNAL_URL or NEXT_PUBLIC_API_URL is required");

const configuredSiteUrl = new URL(process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://thanatos.example");
if (!["http:", "https:"].includes(configuredSiteUrl.protocol) || configuredSiteUrl.username || configuredSiteUrl.password) {
  throw new Error("SITE_URL must be an HTTP(S) origin without credentials");
}
export const canonicalSiteUrl = configuredSiteUrl.origin;
