"use client";

import { RibbonBackdrop } from "@/components/effects/ribbon-backdrop";
import { useTradePulse } from "./use-trade-pulse";

/** The ribbons, with a pair of lights for every trade in the open market. */
export function MarketBackdrop({ className }: { className?: string }) {
  return (
    <RibbonBackdrop {...(className && { className })} pulse={useTradePulse()} />
  );
}
