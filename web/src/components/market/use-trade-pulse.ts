import type { LightPulse } from "@/components/effects/light-pulse";
import { useMarkets } from "./markets-provider";

/** Changes with every trade in the open market. Bigger ones are stronger. */
export function useTradePulse(): LightPulse | undefined {
  const { selected, state } = useMarkets();
  const trade = state.trades[0];
  // Trades from before the page opened don't light up.
  if (!trade || trade.id < 0) return undefined;
  const size = trade.amount / selected.typicalAmount;
  return {
    id: `${selected.id}-${trade.id}`,
    strength: trade.own ? 1 : Math.min(1, 0.5 + 0.4 * size),
  };
}
