import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { env } from "@/lib/env";
import { type User, userSchema } from "./schemas";

const SESSION_COOKIE = "JSESSIONID";

/** The signed-in user, or null. Asks the backend at most once per request. */
export const getUser = cache(async (): Promise<User | null> => {
  const session = (await cookies()).get(SESSION_COOKIE);
  if (!session) return null;

  const response = await fetch(`${env.BACKEND_URL}/api/v1/auth/me`, {
    headers: { Cookie: `${SESSION_COOKIE}=${session.value}` },
    cache: "no-store",
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Session check failed: ${response.status}`);
  return userSchema.parse(await response.json());
});
