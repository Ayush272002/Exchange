"use client";

import { useTranslations } from "next-intl";
import { useMarkets } from "../markets-provider";
import { useMarketFormat } from "../use-market-format";

export function OrderStatus() {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);

  function text() {
    if (!state.result) return t("resultHint");
    const { side, filled, average, resting } = state.result;
    const asset = selected.base;
    const rest = format.amount(resting);
    if (average === null) return t("resultResting", { asset, rest });
    const values = {
      side,
      asset,
      amount: format.amount(filled),
      price: format.price(average),
    };
    return resting > 0
      ? t("resultPartial", { ...values, rest })
      : t("resultFilled", values);
  }

  return (
    <p role="status" className="min-h-10 text-sm text-muted-foreground">
      {text()}
    </p>
  );
}
