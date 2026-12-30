export function publicMediaUrl(path: string): string {
  if (!path.startsWith("/api/v1/")) return path;
  const publicApiBase = (process.env.NEXT_PUBLIC_API_URL || "/api/v1").replace(/\/+$/, "");
  return `${publicApiBase}${path.slice("/api/v1".length)}`;
}

export function publicArticleBody(html: string): string {
  return html.replace(
    /(\bsrc=["'])(\/api\/v1\/media\/[^"']+)(["'])/gi,
    (_match, before: string, path: string, after: string) => `${before}${publicMediaUrl(path)}${after}`
  );
}
