"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { useMarkets } from "./markets-provider";
import { useMarketFormat } from "./use-market-format";

const columns = "grid grid-cols-3 gap-2 px-5";

export function RecentTrades() {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);

  return (
    <section aria-label={t("recentTrades")} className="py-4 text-sm">
      <h2 className="px-5 font-medium">{t("recentTrades")}</h2>
      <div className={cn(columns, "mt-3 mb-1 text-xs text-muted-foreground")}>
        <span>{t("side")}</span>
        <span className="text-right">
          {t("price", { asset: selected.quote })}
        </span>
        <span className="text-right">
          {t("amount", { asset: selected.base })}
        </span>
      </div>
      <ol>
        {state.trades.map(({ id, side, price, amount }) => (
          <li
            key={id}
            className={cn(
              columns,
              "h-6 enter items-center tabular-nums [animation-duration:0.4s] max-xl:nth-[n+7]:hidden",
            )}
          >
            <span className={side === "buy" ? "text-up" : "text-down"}>
              {t(side)}
            </span>
            <span className="text-right">{format.price(price)}</span>
            <span className="text-right text-muted-foreground">
              {format.amount(amount)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
