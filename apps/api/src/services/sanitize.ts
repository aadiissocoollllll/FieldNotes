import xss, {
  escapeHtml,
  friendlyAttrValue,
  parseTag,
  safeAttrValue as defaultSafeAttrValue
} from "xss";

const allowedTags = [
  "p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "h4", "blockquote",
  "ul", "ol", "li", "a", "code", "pre", "table", "thead", "tbody", "tr", "th", "td", "hr", "img"
];
const allowedSchemes = new Set(["http", "https", "mailto"]);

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

function normalizePlaceholderText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "")
    .trim()
    .toLowerCase();
}

function isPlaceholderText(value: string): boolean {
  const normalized = normalizePlaceholderText(value);
  return PLACEHOLDER_TEXT.some((placeholder) => normalizePlaceholderText(placeholder) === normalized);
}

function removePlaceholderBlocks(value: string): string {
  let result = value || "";
  result = result.replace(/<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_match, _tag, inner) =>
    isPlaceholderText(inner) ? "" : _match
  );
  result = result.replace(/<(li|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_match, _tag, inner) =>
    isPlaceholderText(inner) ? "" : _match
  );
  return result.replace(/(?:<p>\s*<br\s*\/?>\s*<\/p>|<p>\s*<\/p>|<div>\s*<\/div>)\s*/gi, "");
}

export function sanitizePlainText(value: string): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return !trimmed || isPlaceholderText(trimmed) ? "" : trimmed;
}

export function sanitizeArticleMetadata(value: unknown): Record<string, string | number | boolean | string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, string | number | boolean | string[]> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === "string") {
      const cleaned = sanitizePlainText(raw);
      if (cleaned) result[key] = cleaned;
    } else if (Array.isArray(raw)) {
      const items = raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => sanitizePlainText(item))
        .filter(Boolean);
      if (items.length) result[key] = items;
    } else if (typeof raw === "number" || typeof raw === "boolean") {
      result[key] = raw;
    }
  }
  return result;
}

export function sanitizeArticleBody(value: string): string {
  const sanitized = xss(removePlaceholderBlocks(value), {
    whiteList: {
      ...Object.fromEntries(allowedTags.map((tag) => [tag, []])),
      a: ["href", "title"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      img: ["src", "alt", "title", "width", "height", "loading"]
    },
    stripIgnoreTag: true,
    stripIgnoreTagBody: ["script", "style"],
    safeAttrValue: (tag, name, attributeValue, cssFilter) => {
      if (name === "href" || name === "src") {
        const normalizedValue = friendlyAttrValue(attributeValue).replace(/[\u0000-\u0020]+/g, "");
        const scheme = /^([a-z][a-z\d+.-]*):/i.exec(normalizedValue)?.[1].toLowerCase();
        if (scheme && !allowedSchemes.has(scheme)) return "";
      }
      return defaultSafeAttrValue(tag, name, attributeValue, cssFilter);
    }
  });
  return parseTag(
    sanitized,
    (_sourcePosition, _position, tag, html, isClosing) => {
      if (tag.toLowerCase() !== "a" || isClosing) return html;
      return html.replace(/\/?>$/, ' target="_blank" rel="noreferrer">');
    },
    escapeHtml
  );
}
