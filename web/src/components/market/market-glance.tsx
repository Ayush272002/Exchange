"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { RollingNumber } from "@/components/effects/rolling-number";
import { useMarkets } from "./markets-provider";
import { dayStats } from "@/lib/market/simulation";
import { useMarketFormat } from "./use-market-format";
import { PairName } from "./asset-icon";
import { CandleChart } from "./candle-chart";
import { trendColour } from "./trend";

/** The live market in a small card. */
export function MarketGlance({ children }: { children?: ReactNode }) {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);
  const { change } = dayStats(state);

  return (
    <section
      aria-label={t("preview")}
      className="edge-light relative overflow-hidden panel"
    >
      <div className="flex items-center justify-between gap-6 border-b px-5 py-4">
        <PairName market={selected} />
        <p className="flex items-baseline gap-3 tabular-nums">
          <span className="text-2xl font-semibold tracking-tight">
            <RollingNumber value={format.price(state.last)} />
          </span>
          <span className={cn("text-sm font-medium", trendColour(change))}>
            {format.percent(change)}
          </span>
        </p>
      </div>
      <CandleChart className="h-64" />
      {children}
    </section>
  );
}
