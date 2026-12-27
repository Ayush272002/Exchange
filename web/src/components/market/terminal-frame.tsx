"use client";

import type { ReactNode } from "react";
import { useMarkets } from "./markets-provider";
import { CandleChart } from "./candle-chart";
import { MarketStats } from "./market-stats";

type TerminalFrameProps = {
  id?: string;
  label: string;
  book: ReactNode;
  side: ReactNode;
  children?: ReactNode;
};

/** The open market's numbers and chart, with room for what goes beside them. */
export function TerminalFrame({
  id,
  label,
  book,
  side,
  children,
}: TerminalFrameProps) {
  return (
    <section
      id={id}
      aria-label={label}
      className="edge-light relative overflow-hidden panel shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)]"
    >
      <TradeLights />
      <MarketStats />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_300px_300px]">
        <CandleChart className="h-80 lg:h-full lg:min-h-[460px]" />
        <div className="border-t max-lg:order-1 lg:border-t-0 lg:border-l">
          {book}
        </div>
        <div className="border-t max-xl:lg:col-span-2 xl:border-t-0 xl:border-l">
          {side}
        </div>
      </div>
      {children}
    </section>
  );
}

/** The background's two lights, along the top edge. Quicker, to finish before the next trade. */
function TradeLights() {
  const { selected, state } = useMarkets();
  return (
    <div
      // Starts again for each trade.
      key={`${selected.id}-${state.trades[0]?.id}`}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-1 flex h-0.5 motion-reduce:hidden"
    >
      <span className="flex-1 animate-[meet_750ms_ease-in_both] bg-linear-to-l from-white via-up via-15% to-transparent to-60% [--from:-100%]" />
      <span className="flex-1 animate-[meet_750ms_ease-in_both] bg-linear-to-r from-white via-down via-15% to-transparent to-60% [--from:100%]" />
    </div>
  );
}
