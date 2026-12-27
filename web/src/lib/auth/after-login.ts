import { DEFAULT_TRADE_PATH, marketSlugs } from "@/lib/market/trade-path";

const allowed = ["/account", ...marketSlugs.map((slug) => `/trade/${slug}`)];

/**
 * Where to go after logging in. Only known pages count, so a crafted link
 * can't send anyone to another site.
 */
export function afterLogin(query: string): string {
  const next = new URLSearchParams(query).get("next");
  return next && allowed.includes(next) ? next : DEFAULT_TRADE_PATH;
}
