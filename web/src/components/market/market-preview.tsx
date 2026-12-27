"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useMarkets } from "./markets-provider";
import { tradePath } from "@/lib/market/trade-path";
import { OrderBook } from "./order-book";
import { RecentTrades } from "./recent-trades";
import { TerminalFrame } from "./terminal-frame";

export const PREVIEW_ID = "live";

/** The live market to look at. Placing orders happens on the trade page. */
export function MarketPreview() {
  const t = useTranslations("Market");
  const { selected } = useMarkets();
  return (
    <TerminalFrame
      id={PREVIEW_ID}
      label={t("preview")}
      book={<OrderBook />}
      side={
        <div className="flex h-full flex-col">
          <RecentTrades />
          <div className="mt-auto flex flex-col gap-3 border-t p-5 text-center text-sm text-muted-foreground">
            <Button asChild variant="buy" size="lg" className="text-base">
              <Link href={tradePath(selected.id)}>
                {t("startTrading", { asset: selected.base })}
              </Link>
            </Button>
            {t("startTradingNote")}
          </div>
        </div>
      }
    />
  );
}
