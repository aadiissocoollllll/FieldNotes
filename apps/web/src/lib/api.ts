const baseUrl = typeof window === "undefined"
  ? process.env.FIELDNOTES_API_INTERNAL_URL || process.env.THANATOS_API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL
  : process.env.NEXT_PUBLIC_API_URL || "/api/v1";
if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is required");

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.body instanceof FormData ? {} : { "content-type": "application/json" }),
      "x-thanatos-client": "web",
      ...init.headers
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({ error: "Request failed" })) as { error?: string };
    throw new ApiError(payload.error || `Request failed (${response.status})`, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function apiUrl(path: string): string {
  return `${baseUrl}${path}`;
}
