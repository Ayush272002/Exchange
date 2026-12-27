import { getLocale } from "next-intl/server";
import { DEFAULT_TRADE_PATH } from "@/lib/market/trade-path";
import { redirect } from "@/i18n/navigation";
import { getUser } from "@/lib/auth/session";

/** Sends people who are already logged in to trading. */
export async function RedirectSignedIn() {
  // If the backend is down, still show the form: it reports the problem itself.
  const user = await getUser().catch(() => null);
  if (user) redirect({ href: DEFAULT_TRADE_PATH, locale: await getLocale() });
  return null;
}
