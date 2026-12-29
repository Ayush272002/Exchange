import { apiGet, apiPost } from "@/lib/api-client";
import { AMOUNT_SCALE, type Market } from "@/lib/market/markets";
import type { Side } from "@/lib/market/book";
import {
  BALANCES_PATH,
  balancesSchema,
  ORDERS_PATH,
  ordersSchema,
  type Portfolio,
} from "./schemas";

export type NewOrder = {
  market: Market;
  side: Side;
  /** In ticks. */
  price: number;
  /** In ten-thousandths of the base asset. */
  amount: number;
};

/** Sending the same ID again never places a second order. */
export const placeOrder = (id: string, order: NewOrder) =>
  apiPost(ORDERS_PATH, {
    json: {
      clientOrderId: id,
      instrument: order.market.id.replace("-", "_"),
      side: order.side.toUpperCase(),
      price: (order.price * order.market.tickSize).toFixed(
        order.market.priceDecimals,
      ),
      quantity: (order.amount / AMOUNT_SCALE).toFixed(4),
    },
  });

export async function loadPortfolio(): Promise<Portfolio> {
  const [balances, orders] = await Promise.all([
    apiGet(BALANCES_PATH),
    apiGet(ORDERS_PATH),
  ]);
  return {
    balances: balancesSchema.parse(balances),
    orders: ordersSchema.parse(orders),
  };
}
