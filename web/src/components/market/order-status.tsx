"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { OrderOutcome } from "@/components/portfolio/use-place-order";
import type { NewOrder } from "@/lib/trading/api";
import { useMarketFormat } from "./use-market-format";
import { useMarkets } from "./markets-provider";

export type SentOrder = NewOrder & { outcome: OrderOutcome };

/** Says what came of the last order. */
export function OrderStatus({ sent }: { sent: SentOrder | undefined }) {
  const t = useTranslations("Market");
  const { selected } = useMarkets();
  const format = useMarketFormat(selected);

  function text() {
    if (!sent) return t("resultHint");
    const { side, price, amount } = sent;
    const isBuy = side === "buy";
    return t(sent.outcome, {
      asset: isBuy ? selected.quote : selected.base,
      reserved: isBuy ? format.value(price, amount) : format.amount(amount),
    });
  }

  return (
    <p
      role="status"
      className={cn(
        "min-h-10 text-sm",
        sent && sent.outcome !== "placed"
          ? "text-destructive"
          : "text-muted-foreground",
      )}
    >
      {text()}
    </p>
  );
}
