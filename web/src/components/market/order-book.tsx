"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { RollingNumber } from "@/components/effects/rolling-number";
import { useMarkets } from "./markets-provider";
import { type Level, priceLevels, type Side } from "@/lib/market/book";
import { useMarketFormat } from "./use-market-format";
import { trendColour } from "./trend";

const ROWS = 9;
const columns = "grid grid-cols-3 gap-2 px-5";

type OrderBookProps = {
  /** Without it, the prices are only for looking at. */
  onPickPrice?: (ticks: number) => void;
};

export function OrderBook({ onPickPrice }: OrderBookProps) {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);
  const asks = priceLevels(state.book.asks, ROWS);
  const bids = priceLevels(state.book.bids, ROWS);
  const deepest = Math.max(asks.at(-1)?.total ?? 1, bids.at(-1)?.total ?? 1);
  const current = state.candles.at(-1)!;
  const spread = (asks[0]?.price ?? 0) - (bids[0]?.price ?? 0);

  const rows = (side: Side, levels: Level[]) =>
    levels.map((level) => (
      <BookRow
        key={level.price}
        side={side}
        level={level}
        depth={level.total / deepest}
        format={format}
        label={t("usePrice", { price: format.price(level.price) })}
        onPick={onPickPrice && (() => onPickPrice(level.price))}
      />
    ));

  return (
    <section aria-label={t("book")} className="flex flex-col py-4 text-sm">
      <h2 className="px-5 text-sm font-medium">{t("book")}</h2>
      <div className={cn(columns, "mt-3 mb-1 text-xs text-muted-foreground")}>
        <span>{t("price", { asset: selected.quote })}</span>
        <span className="text-right">
          {t("amount", { asset: selected.base })}
        </span>
        <span className="text-right">
          {t("total", { asset: selected.base })}
        </span>
      </div>
      <div className="flex min-h-54 flex-col-reverse justify-start">
        {rows("sell", asks)}
      </div>
      <div className="flex items-baseline justify-between px-5 py-2.5 tabular-nums">
        <span
          className={cn(
            "text-lg font-semibold",
            trendColour(current.close - current.open),
          )}
        >
          <RollingNumber value={format.price(state.last)} />
        </span>
        {spread > 0 && (
          <span className="text-xs text-muted-foreground">
            {t("spread")} {format.price(spread)}
          </span>
        )}
      </div>
      <div className="min-h-54">{rows("buy", bids)}</div>
    </section>
  );
}

type BookRowProps = {
  side: Side;
  level: Level;
  depth: number;
  format: ReturnType<typeof useMarketFormat>;
  label: string;
  onPick: (() => void) | undefined;
};

function BookRow({ side, level, depth, format, label, onPick }: BookRowProps) {
  const isBuy = side === "buy";
  const className = cn(
    columns,
    "relative h-6 w-full items-center text-left tabular-nums",
  );
  const cells = (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-px right-0 w-full origin-right transition-transform duration-300",
          isBuy
            ? "bg-linear-to-l from-up/22 to-up-glow/8"
            : "bg-linear-to-l from-down/22 to-down-glow/8",
        )}
        style={{ transform: `scaleX(${depth})` }}
      />
      <span
        className={cn("relative font-medium", isBuy ? "text-up" : "text-down")}
      >
        {level.own && (
          <span
            data-testid="own-level"
            className="absolute top-1/2 -left-3 size-1.5 -translate-y-1/2 rounded-full bg-foreground"
          />
        )}
        {format.price(level.price)}
      </span>
      <span className="relative text-right">{format.amount(level.amount)}</span>
      <span className="relative text-right text-muted-foreground">
        {format.amount(level.total)}
      </span>
    </>
  );

  if (!onPick) return <div className={className}>{cells}</div>;
  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={label}
      // Prices move constantly, so the keyboard uses the price field instead.
      tabIndex={-1}
      className={cn(className, "cursor-pointer hover:bg-raised")}
    >
      {cells}
    </button>
  );
}
