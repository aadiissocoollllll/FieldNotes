const PLACEHOLDER_TEXT = [
  "State the viewpoint clearly at the outset.",
  "Explain the evidence and values informing this position.",
  "Engage fairly with opposing views.",
  "Note relevant affiliations or interests.",
  "No public references have been listed.",
  "No public references listed.",
  "Add references here.",
  "Write your abstract here.",
  "Describe the methodology used.",
  "Add keywords here.",
  "Enter your findings here.",
  "Describe the limitations here."
];

function normalized(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "")
    .trim()
    .toLowerCase();
}

export function sanitizeArticleBody(value: string): string {
  let result = value || "";
  result = result.replace(/<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/gi, (match, _tag, inner) =>
    PLACEHOLDER_TEXT.some((placeholder) => normalized(placeholder) === normalized(inner)) ? "" : match
  );
  result = result.replace(/<(li|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi, (match, _tag, inner) =>
    PLACEHOLDER_TEXT.some((placeholder) => normalized(placeholder) === normalized(inner)) ? "" : match
  );
  return result.replace(/(?:<p>\s*(?:<br\s*\/?>)?\s*<\/p>|<p>\s*<\/p>|<div>\s*<\/div>)\s*/gi, "");
}

export function sanitizeArticleMetadata(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === "string") {
      const cleaned = raw.trim();
      if (cleaned && !PLACEHOLDER_TEXT.some((placeholder) => normalized(placeholder) === normalized(cleaned))) {
        result[key] = cleaned;
      }
    } else if (Array.isArray(raw)) {
      const items = raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item && !PLACEHOLDER_TEXT.some((placeholder) => normalized(placeholder) === normalized(item)));
      if (items.length) result[key] = items;
    } else if (typeof raw === "number" || typeof raw === "boolean") {
      result[key] = raw;
    }
  }
  return result;
}

export function documentMetadataEntries(value: unknown): [string, string][] {
  const entries: [string, string][] = [];
  for (const [key, item] of Object.entries(sanitizeArticleMetadata(value))) {
    const label = key.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ");
    if (typeof item === "string" && item.trim()) {
      entries.push([label, item]);
      continue;
    }
    if (typeof item === "number" || typeof item === "boolean") {
      entries.push([label, String(item)]);
      continue;
    }
    if (Array.isArray(item)) {
      const values = item.filter((entry): entry is string | number => typeof entry === "string" || typeof entry === "number");
      if (values.length) entries.push([label, values.join(", ")]);
    }
  }
  return entries;
}
