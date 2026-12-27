"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { RollingNumber } from "@/components/effects/rolling-number";
import { useMarkets } from "./markets-provider";
import { dayStats } from "@/lib/market/simulation";
import { useMarketFormat } from "./use-market-format";
import { PairName } from "./asset-icon";
import { trendColour } from "./trend";

export function MarketStats() {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);
  const { change, high, low, volume } = dayStats(state);

  const stats = [
    { label: t("dayChange"), value: format.percent(change), change },
    { label: t("dayHigh"), value: format.price(high) },
    { label: t("dayLow"), value: format.price(low) },
    {
      label: t("dayVolume"),
      value: `${format.volume(volume)} ${selected.base}`,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-3 border-b px-5 py-4">
      <PairName market={selected} />
      <p
        className={cn(
          "text-3xl font-semibold tracking-tight tabular-nums",
          trendColour(change),
        )}
      >
        <span className="sr-only">{t("lastPrice")} </span>
        <RollingNumber value={format.price(state.last)} />
      </p>
      <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {stats.map(({ label, value, change: trend }) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                "mt-0.5 font-medium tabular-nums",
                trend !== undefined && trendColour(trend),
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="ml-auto flex items-center gap-2 text-xs text-muted-foreground max-xl:hidden">
        <span aria-hidden className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-up opacity-60" />
          <span className="size-2 rounded-full bg-up" />
        </span>
        {t("simulated")}
      </p>
    </div>
  );
}
