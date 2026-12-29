"use client";

import { useRef } from "react";
import { useAddress } from "@/i18n/use-address";
import { ApiError } from "@/lib/api-client";
import { tradePath } from "@/lib/market/trade-path";
import { type NewOrder, placeOrder } from "@/lib/trading/api";
import { usePortfolio } from "./portfolio-provider";

export type OrderOutcome = "placed" | "noFunds" | "refused" | "unanswered";

/**
 * Places orders. When no answer comes back, the order may still have arrived,
 * so trying the same one again reuses its ID and can't place it twice.
 */
export function usePlaceOrder() {
  const { refresh } = usePortfolio();
  const address = useAddress();
  const unanswered = useRef<{ order: string; id: string }>(null);

  return async (order: NewOrder): Promise<OrderOutcome> => {
    const key = JSON.stringify(order);
    const id =
      unanswered.current?.order === key
        ? unanswered.current.id
        : crypto.randomUUID();
    unanswered.current = { order: key, id };

    try {
      await placeOrder(id, order);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 401) {
        address.load(`/login?next=${tradePath(order.market.id)}`);
      }
      if (status !== 422 && status !== 400) return "unanswered";
      unanswered.current = null;
      return status === 422 ? "noFunds" : "refused";
    }

    unanswered.current = null;
    // The order is in, even if the new balances can't be fetched.
    await refresh().catch(() => undefined);
    return "placed";
  };
}
