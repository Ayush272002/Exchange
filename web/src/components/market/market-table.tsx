"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { useMarkets } from "./markets-provider";
import type { Market } from "@/lib/market/markets";
import { dayStats, type MarketState } from "@/lib/market/simulation";
import { useMarketFormat } from "./use-market-format";
import { PairName } from "./asset-icon";
import { PREVIEW_ID } from "./market-preview";
import { Sparkline } from "./sparkline";
import { trendColour } from "./trend";

const cell = "px-5 py-4 text-right tabular-nums";
const wide = "max-lg:hidden";

export function MarketTable() {
  const t = useTranslations("Market");
  const { all } = useMarkets();

  const headings = [
    { key: "pair", className: "text-left" },
    { key: "lastPrice" },
    { key: "dayChange" },
    { key: "dayHigh", className: wide },
    { key: "dayLow", className: wide },
    { key: "dayVolume", className: wide },
    { key: "dayTrend", className: wide },
  ] as const;

  return (
    <div className="overflow-hidden panel">
      <table className="w-full">
        <thead>
          <tr className="border-b text-sm text-muted-foreground">
            {headings.map((heading) => (
              <th
                key={heading.key}
                scope="col"
                className={cn(
                  "px-5 py-3 text-right font-normal max-sm:px-3",
                  "className" in heading && heading.className,
                )}
              >
                {t(heading.key)}
              </th>
            ))}
            <td className="max-sm:hidden" />
          </tr>
        </thead>
        <tbody className="divide-y">
          {all.map(({ market, state }) => (
            <MarketRow key={market.id} market={market} state={state} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MarketRow({ market, state }: { market: Market; state: MarketState }) {
  const t = useTranslations("Market");
  const { select } = useMarkets();
  const format = useMarketFormat(market);
  const { change, high, low, volume } = dayStats(state);

  function openMarket() {
    select(market.id);
    document.getElementById(PREVIEW_ID)?.scrollIntoView();
  }

  return (
    <tr
      onClick={openMarket}
      className="cursor-pointer transition-colors hover:bg-raised/60"
    >
      <th scope="row" className="px-5 py-4 text-left max-sm:px-3">
        <button
          type="button"
          aria-label={t("viewPairLabel", {
            pair: `${market.base}/${market.quote}`,
          })}
          className="flex cursor-pointer"
        >
          <PairName market={market} />
        </button>
      </th>
      <td className={cn(cell, "font-medium max-sm:px-3")}>
        {format.price(state.last)}
      </td>
      <td className={cn(cell, "max-sm:px-3", trendColour(change))}>
        {format.percent(change)}
      </td>
      <td className={cn(cell, wide)}>{format.price(high)}</td>
      <td className={cn(cell, wide)}>{format.price(low)}</td>
      <td className={cn(cell, wide)}>
        {format.volume(volume)} {market.base}
      </td>
      <td className={cn(cell, wide)}>
        <div className="flex justify-end">
          <Sparkline values={state.candles.map((candle) => candle.close)} />
        </div>
      </td>
      <td className="py-4 pr-5 text-right max-sm:hidden">
        <span
          aria-hidden
          className="rounded-lg border border-input px-4 py-2 text-sm font-medium"
        >
          {t("viewPair")}
        </span>
      </td>
    </tr>
  );
}
