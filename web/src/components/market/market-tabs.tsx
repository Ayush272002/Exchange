"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { useAddress } from "@/i18n/use-address";
import { useMarkets } from "./markets-provider";
import { dayStats } from "@/lib/market/simulation";
import { tradePath } from "@/lib/market/trade-path";
import { useMarketFormat } from "./use-market-format";
import { PairName } from "./asset-icon";
import { trendColour } from "./trend";

/** Switches market without leaving the page, so the market keeps moving. */
export function MarketTabs() {
  const t = useTranslations("Market");
  const { all } = useMarkets();
  return (
    <nav
      aria-label={t("markets")}
      className="flex gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4"
    >
      {all.map((entry) => (
        <MarketTab key={entry.market.id} {...entry} />
      ))}
    </nav>
  );
}

type MarketTabProps = ReturnType<typeof useMarkets>["all"][number];

function MarketTab({ market, state }: MarketTabProps) {
  const { selected, select } = useMarkets();
  const address = useAddress();
  const format = useMarketFormat(market);
  const { change } = dayStats(state);

  return (
    <button
      type="button"
      aria-pressed={market.id === selected.id}
      onClick={() => {
        select(market.id);
        address.replace(tradePath(market.id));
      }}
      className="flex min-w-60 flex-1 cursor-pointer items-center justify-between gap-4 panel px-4 py-3 text-left transition-colors hover:border-input aria-pressed:border-foreground/40 aria-pressed:bg-raised"
    >
      <PairName market={market} />
      <span className="text-right text-sm tabular-nums">
        {format.price(state.last)}
        <span className={cn("block text-xs", trendColour(change))}>
          {format.percent(change)}
        </span>
      </span>
    </button>
  );
}
