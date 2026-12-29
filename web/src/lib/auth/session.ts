import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { z } from "zod";
import { env } from "@/lib/env";
import { userSchema } from "./schemas";

const SESSION_COOKIE = "JSESSIONID";

/** Asks the backend on the signed-in user's behalf. Null when nobody is. */
export async function fetchAsUser<T>(
  path: string,
  schema: z.ZodType<T>,
): Promise<T | null> {
  const session = (await cookies()).get(SESSION_COOKIE);
  if (!session) return null;

  const response = await fetch(`${env.BACKEND_URL}${path}`, {
    headers: { Cookie: `${SESSION_COOKIE}=${session.value}` },
    cache: "no-store",
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`${path} failed: ${response.status}`);
  return schema.parse(await response.json());
}

/** The signed-in user, or null. Asks the backend at most once per request. */
export const getUser = cache(() => fetchAsUser("/api/v1/auth/me", userSchema));
