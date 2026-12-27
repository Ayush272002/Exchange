"use client";

import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { type Market, type MarketId, markets } from "@/lib/market/markets";
import {
  cancelOrder,
  createMarket,
  type MarketState,
  step,
  submitOrder,
  type Ticket,
} from "@/lib/market/simulation";

type State = {
  selected: MarketId;
  states: Record<MarketId, MarketState>;
};

type Action =
  | { type: "select"; id: MarketId }
  | { type: "submit"; ticket: Ticket }
  | { type: "cancel"; orderId: number }
  | { type: "step"; seed: number; now: number };

const STEP_MS = 800;
const CALM_STEP_MS = 4_000;

/** Fixed, so the server and the browser draw the same first screen. */
const START_SEED = 486;

type Markets = {
  selected: Market;
  state: MarketState;
  all: { market: Market; state: MarketState }[];
  select: (id: MarketId) => void;
  submit: (ticket: Ticket) => void;
  cancel: (orderId: number) => void;
};

const MarketsContext = createContext<Markets | null>(null);

type MarketsProviderProps = { start?: MarketId; children: ReactNode };

/** Runs every simulated market and shares it with the page. */
export function MarketsProvider({
  start = markets[0].id,
  children,
}: MarketsProviderProps) {
  const [{ selected, states }, dispatch] = useReducer(
    reduce,
    start,
    initialState,
  );

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const advance = () => {
      if (document.hidden) return;
      dispatch({
        type: "step",
        seed: Math.floor(Math.random() * 2 ** 32),
        now: Date.now(),
      });
    };
    advance();
    const timer = setInterval(advance, calm ? CALM_STEP_MS : STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const value = useMemo<Markets>(
    () => ({
      selected: markets.find((market) => market.id === selected)!,
      state: states[selected],
      all: markets.map((market) => ({ market, state: states[market.id] })),
      select: (id) => dispatch({ type: "select", id }),
      submit: (ticket) => dispatch({ type: "submit", ticket }),
      cancel: (orderId) => dispatch({ type: "cancel", orderId }),
    }),
    [selected, states],
  );

  return <MarketsContext value={value}>{children}</MarketsContext>;
}

export function useMarkets(): Markets {
  const value = use(MarketsContext);
  if (!value) throw new Error("useMarkets needs a MarketsProvider above it");
  return value;
}

function initialState(selected: MarketId): State {
  return {
    selected,
    states: mapMarkets((market, index) =>
      createMarket(market, START_SEED + index),
    ),
  };
}

function reduce(state: State, action: Action): State {
  const change = (update: (current: MarketState) => MarketState): State => ({
    ...state,
    states: {
      ...state.states,
      [state.selected]: update(state.states[state.selected]),
    },
  });

  switch (action.type) {
    case "select":
      return { ...state, selected: action.id };
    case "submit":
      return change((current) => submitOrder(current, action.ticket));
    case "cancel":
      return change((current) => cancelOrder(current, action.orderId));
    case "step":
      return {
        ...state,
        states: mapMarkets((market, index) =>
          step(
            state.states[market.id],
            market,
            action.seed + index,
            action.now,
          ),
        ),
      };
  }
}

function mapMarkets(
  create: (market: (typeof markets)[number], index: number) => MarketState,
): Record<MarketId, MarketState> {
  return Object.fromEntries(
    markets.map((market, index) => [market.id, create(market, index)]),
  ) as Record<MarketId, MarketState>;
}
