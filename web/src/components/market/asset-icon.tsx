import { cn } from "cn";
import type { Asset, Market } from "@/lib/market/markets";

const icons = {
  BTC: {
    colour: "bg-[#f7931a]",
    shape: (
      <path d="M12.8 5v1.6M10.3 5v1.6m2.5 10.8V19m-2.5-1.6V19M8 6.6h5.3a2.6 2.6 0 0 1 0 5.2H9.8m0 0h4a2.8 2.8 0 0 1 0 5.6H8m1.8-10.8v10.8" />
    ),
  },
  ETH: {
    colour: "bg-[#627eea]",
    shape: (
      <path d="m12 4.5 4.8 7.8L12 15l-4.8-2.7L12 4.5Zm-4.8 9.9L12 19.5l4.8-5.1" />
    ),
  },
  USDT: {
    colour: "bg-[#26a17b]",
    shape: (
      <path d="M7 7h10M12 7v11.5M6.5 11.5c0 2.6 11 2.6 11 0s-11-2.6-11 0" />
    ),
  },
} as const;

export function AssetIcon({
  asset,
  className,
}: {
  asset: Asset;
  className?: string;
}) {
  const { colour, shape } = icons[asset];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-7 rounded-full text-white",
        colour,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shape}
      </svg>
    </span>
  );
}

/** Both icons and the name, such as BTC/USDT. */
export function PairName({ market }: { market: Market }) {
  return (
    <span className="flex items-center gap-3 font-semibold">
      <span className="flex">
        <AssetIcon asset={market.base} className="z-1" />
        <AssetIcon asset={market.quote} className="-ml-2.5" />
      </span>
      <span>
        {market.base}
        <span className="text-muted-foreground">/{market.quote}</span>
      </span>
    </span>
  );
}
