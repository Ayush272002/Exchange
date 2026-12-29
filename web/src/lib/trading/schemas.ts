import { z } from "zod";
import type { MarketId } from "@/lib/market/markets";

/** Decimals arrive as text. As numbers they are only for showing. */
const decimal = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .transform(Number);

const marketIds = {
  BTC_USDT: "BTC-USDT",
  ETH_USDT: "ETH-USDT",
  ETH_BTC: "ETH-BTC",
} as const satisfies Record<string, MarketId>;

const sides = { BUY: "buy", SELL: "sell" } as const;

export const balancesSchema = z.array(
  z.object({
    asset: z.enum(["BTC", "ETH", "USDT"]),
    available: decimal,
    reserved: decimal,
  }),
);

export const ordersSchema = z.array(
  z.object({
    id: z.uuid(),
    instrument: z
      .enum(["BTC_USDT", "ETH_USDT", "ETH_BTC"])
      .transform((instrument) => marketIds[instrument]),
    side: z.enum(["BUY", "SELL"]).transform((side) => sides[side]),
    price: decimal,
    quantity: decimal,
    status: z.enum(["PENDING", "OPEN", "FILLED", "CANCELLED", "REJECTED"]),
  }),
);

export type Balance = z.output<typeof balancesSchema>[number];
export type Order = z.output<typeof ordersSchema>[number];
export type Portfolio = { balances: Balance[]; orders: Order[] };

export const BALANCES_PATH = "/api/v1/balances";
export const ORDERS_PATH = "/api/v1/orders";
