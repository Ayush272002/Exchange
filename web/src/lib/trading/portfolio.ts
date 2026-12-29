import "server-only";
import { fetchAsUser } from "@/lib/auth/session";
import {
  BALANCES_PATH,
  balancesSchema,
  ORDERS_PATH,
  ordersSchema,
  type Portfolio,
} from "./schemas";

/** The signed-in user's money and orders, or null for visitors. */
export async function getPortfolio(): Promise<Portfolio | null> {
  const [balances, orders] = await Promise.all([
    fetchAsUser(BALANCES_PATH, balancesSchema),
    fetchAsUser(ORDERS_PATH, ordersSchema),
  ]);
  return balances && orders && { balances, orders };
}
