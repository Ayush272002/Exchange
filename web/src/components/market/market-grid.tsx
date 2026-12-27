"use client";

import type { ReactNode } from "react";
import { GlowGrid } from "@/components/effects/glow-grid";
import { useTradePulse } from "./use-trade-pulse";

/** The page background, which lights up with every trade. */
export function MarketGrid({ children }: { children: ReactNode }) {
  return <GlowGrid pulse={useTradePulse()}>{children}</GlowGrid>;
}
