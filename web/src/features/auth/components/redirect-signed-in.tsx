import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getUser } from "../session";

/** Sends people who are already logged in to their account. */
export async function RedirectSignedIn() {
  // If the backend is down, still show the form: it reports the problem itself.
  const user = await getUser().catch(() => null);
  if (user) redirect({ href: "/account", locale: await getLocale() });
  return null;
}
