import { useFormatter } from "next-intl";
import { AMOUNT_SCALE, type Market } from "@/lib/market/markets";

/** One place for how this market's prices and amounts are written. */
export function useMarketFormat({ tickSize, priceDecimals }: Market) {
  const format = useFormatter();
  const fixed = (value: number, digits: number) =>
    format.number(value, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  return {
    price: (ticks: number) => fixed(ticks * tickSize, priceDecimals),
    amount: (units: number) => fixed(units / AMOUNT_SCALE, 4),
    volume: (units: number) =>
      format.number(units / AMOUNT_SCALE, { maximumFractionDigits: 0 }),
    value: (ticks: number, units: number) =>
      fixed(
        (ticks * tickSize * units) / AMOUNT_SCALE,
        Math.max(2, priceDecimals),
      ),
    percent: (share: number) =>
      format.number(share, {
        style: "percent",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        signDisplay: "exceptZero",
      }),
  };
}

/** What goes in the price field: plain digits, whatever the language. */
export function priceInput(market: Market, ticks: number): string {
  return (ticks * market.tickSize).toFixed(market.priceDecimals);
}
