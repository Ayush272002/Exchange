"use client";

import { RibbonBackdrop } from "@/components/effects/ribbon-backdrop";
import { useMarkets } from "../markets-provider";

/** The ribbons, with a pair of lights for every trade in the open market. */
export function MarketBackdrop({ className }: { className?: string }) {
  const { selected, state } = useMarkets();
  const trade = state.latestTrade;
  return (
    <RibbonBackdrop
      {...(className && { className })}
      pulse={
        trade
          ? {
              id: `${selected.id}-${trade.id}`,
              strength: trade.own
                ? 1
                : brightness(trade.amount, selected.typicalAmount),
            }
          : undefined
      }
    />
  );
}

/** Bigger trades shine brighter. */
function brightness(amount: number, typicalAmount: number): number {
  return Math.min(1, 0.5 + (0.4 * amount) / typicalAmount);
}
