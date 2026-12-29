const CSRF_COOKIE = "XSRF-TOKEN";
const CSRF_HEADER = "X-XSRF-TOKEN";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
    this.name = "ApiError";
  }
}

type PostBody = { json: unknown } | { form: Record<string, string> };

export async function apiGet(path: string): Promise<unknown> {
  const response = await fetch(path);
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}

/** Sends a POST from the browser with the CSRF token Spring Security expects. */
export async function apiPost(path: string, body?: PostBody): Promise<void> {
  const response = await fetch(path, {
    method: "POST",
    headers: { [CSRF_HEADER]: await csrfToken(), ...contentType(body) },
    body: encode(body),
  });
  if (!response.ok) throw new ApiError(response.status);
}

function contentType(body?: PostBody): Record<string, string> {
  // For forms, fetch sets the header itself from URLSearchParams.
  return body && "json" in body ? { "Content-Type": "application/json" } : {};
}

function encode(body?: PostBody) {
  if (!body) return undefined;
  return "json" in body
    ? JSON.stringify(body.json)
    : new URLSearchParams(body.form);
}

async function csrfToken(): Promise<string> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;
  // Any API response sets the cookie, including a 401 for visitors.
  await fetch("/api/v1/auth/me");
  return readCookie(CSRF_COOKIE) ?? "";
}

function readCookie(name: string): string | undefined {
  const prefix = `${name}=`;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));
  return cookie && decodeURIComponent(cookie.slice(prefix.length));
}
