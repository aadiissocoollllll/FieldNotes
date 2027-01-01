"use client";

export type ReadingHistoryItem = {
  id: string;
  title: string;
  href: string;
  authorName: string;
  publicationName?: string;
  readAt: string;
};

const HISTORY_KEY = "thanatos:reading-history";
const MAX_HISTORY = 40;

export function estimateReadingMinutes(text: string): number {
  const plain = text.replace(/<[^>]+>/g, " ").trim();
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 225));
}

export function countWords(text: string): number {
  const plain = text.replace(/<[^>]+>/g, " ").trim();
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function recordReadingHistory(item: Omit<ReadingHistoryItem, "readAt">): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const existing: ReadingHistoryItem[] = raw ? (JSON.parse(raw) as ReadingHistoryItem[]) : [];
    const filtered = existing.filter((entry) => entry.id !== item.id);
    const next: ReadingHistoryItem[] = [
      { ...item, readAt: new Date().toISOString() },
      ...filtered
    ].slice(0, MAX_HISTORY);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadReadingHistory(): ReadingHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ReadingHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function clearReadingHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage failures
  }
}

export function buildBibtexCitation(input: {
  title: string;
  authorName: string;
  publicationName?: string;
  publishedAt: string;
  url: string;
}): string {
  const year = new Date(input.publishedAt).getUTCFullYear() || new Date().getUTCFullYear();
  const authorKey = input.authorName.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12) || "thanatos";
  const titleKey = input.title.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12) || "work";
  return [
    `@article{${authorKey}${year}${titleKey},`,
    `  author = {${input.authorName}},`,
    `  title = {${input.title}},`,
    `  journal = {${input.publicationName || "THANATOS"}},`,
    `  year = {${year}},`,
    `  url = {${input.url}}`,
    `}`
  ].join("\n");
}

export function buildRisCitation(input: {
  title: string;
  authorName: string;
  publicationName?: string;
  publishedAt: string;
  url: string;
}): string {
  const year = new Date(input.publishedAt).getUTCFullYear() || new Date().getUTCFullYear();
  return [
    "TY  - ELEC",
    `TI  - ${input.title}`,
    `AU  - ${input.authorName}`,
    `JO  - ${input.publicationName || "THANATOS"}`,
    `PY  - ${year}`,
    `UR  - ${input.url}`,
    "ER  - "
  ].join("\n");
}

export function buildApaCitation(input: {
  title: string;
  authorName: string;
  publicationName?: string;
  publishedAt: string;
  url: string;
}): string {
  const date = new Date(input.publishedAt);
  const year = Number.isNaN(date.getTime()) ? "n.d." : date.getUTCFullYear();
  return `${input.authorName} (${year}). ${input.title}. ${input.publicationName || "THANATOS"}. ${input.url}`;
}
