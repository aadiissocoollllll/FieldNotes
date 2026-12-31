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

export function sanitizeArticleBody(value: string): string {
  const sanitized = xss(value, {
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
