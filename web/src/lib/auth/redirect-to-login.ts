import "server-only";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

/** Asks for a login, then comes back to where they were going. */
export async function redirectToLogin(next: string): Promise<never> {
  return redirect({
    href: { pathname: "/login", query: { next } },
    locale: await getLocale(),
  });
}
