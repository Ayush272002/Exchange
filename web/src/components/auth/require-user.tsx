import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { redirect } from "@/i18n/navigation";
import { getUser } from "@/lib/auth/session";

type RequireUserProps = { from: string; children: ReactNode };

/** Shows its children to people who are logged in, and asks others to. */
export async function RequireUser({ from, children }: RequireUserProps) {
  if (!(await getUser())) {
    redirect({
      href: { pathname: "/login", query: { next: from } },
      locale: await getLocale(),
    });
  }
  return children;
}
