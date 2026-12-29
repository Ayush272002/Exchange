import { useFormatter } from "next-intl";
import type { Asset } from "@/lib/market/markets";

/** An amount of money, with as many decimals as it needs. */
export function Decimal({ value, asset }: { value: number; asset: Asset }) {
  const format = useFormatter();
  return (
    <span className="tabular-nums">
      {format.number(value, { maximumFractionDigits: 8 })} {asset}
    </span>
  );
}
