import { z } from "zod";
import { slugify } from "./slug.js";

export const articleTitleSchema = z.string().trim().max(240);

export function articleSlugBase(title: string): string {
  return title.trim() ? slugify(title) : "untitled";
}

export function hasArticleTitle(title: string): boolean {
  return Boolean(title.trim()) && title.trim() !== "Untitled investigation";
}
