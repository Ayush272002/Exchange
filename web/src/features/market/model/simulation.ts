import {
  averagePrice,
  type Book,
  type Fill,
  type Order,
  placeOrder,
  removeOrders,
  type Side,
  totalAmount,
} from "./book";
import type { Market } from "./markets";
import { normal, type Random, seededRandom } from "./random";

export type Candle = {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type OwnTrade = {
  id: number;
  side: Side;
  price: number;
  amount: number;
};

/** The newest trade by anyone, however many orders it filled. */
export type LatestTrade = {
  id: number;
  amount: number;
  own: boolean;
};

export type OrderResult = {
  side: Side;
  filled: number;
  average: number | null;
  /** Waiting in the book. Always 0 for market orders. */
  resting: number;
};

export type Ticket = {
  type: "limit" | "market";
  side: Side;
  price: number;
  amount: number;
};

export type MarketState = {
  book: Book;
  /** The price other traders currently quote around. */
  reference: number;
  last: number;
  /** One day, oldest first. The newest is still changing. */
  candles: Candle[];
  /** Which 15-minute slot the newest candle covers. Null until it starts. */
  slot: number | null;
  ownTrades: OwnTrade[];
  latestTrade: LatestTrade | null;
  result: OrderResult | null;
  nextId: number;
};

export const CANDLE_SECONDS = 15 * 60;
const CANDLES = 96;
const LEVELS = 16;
const OWN_TRADES_KEPT = 20;

export function createMarket(market: Market, seed: number): MarketState {
  const random = seededRandom(seed);
  const candles = createHistory(market, random);
  const last = candles.at(-1)!.close;
  return quote(
    {
      book: { bids: [], asks: [] },
      reference: last,
      last,
      candles,
      slot: null,
      ownTrades: [],
      latestTrade: null,
      result: null,
      nextId: 1,
    },
    market,
    random,
  );
}

/** Moves the market on: quotes shift, and usually somebody trades. */
export function step(
  state: MarketState,
  market: Market,
  seed: number,
  now: number,
): MarketState {
  const random = seededRandom(seed);
  const pull = (market.startPrice - state.reference) * 0.0001;
  const reference = Math.max(
    LEVELS + 2,
    state.reference + normal(random) * 1.4 + pull,
  );
  const quoted = quote({ ...startSlot(state, now), reference }, market, random);
  if (random() > 0.7) return quoted;

  const side = random() < 0.5 ? "buy" : "sell";
  return trade(quoted, {
    side,
    price: Math.round(reference) + (side === "buy" ? 3 : -3),
    amount: randomAmount(market, random),
    own: false,
    keepRest: false,
  }).state;
}

export function submitOrder(state: MarketState, ticket: Ticket): MarketState {
  const isMarket = ticket.type === "market";
  const anyPrice = ticket.side === "buy" ? Infinity : 0;
  const {
    state: next,
    fills,
    rest,
  } = trade(state, {
    side: ticket.side,
    price: isMarket ? anyPrice : ticket.price,
    amount: ticket.amount,
    own: true,
    keepRest: !isMarket,
  });
  return {
    ...next,
    // Big orders move the market.
    reference: next.reference + (next.last - next.reference) * 0.6,
    result: {
      side: ticket.side,
      filled: totalAmount(fills),
      average: fills.length > 0 ? averagePrice(fills) : null,
      resting: isMarket ? 0 : rest,
    },
  };
}

export function cancelOrder(state: MarketState, id: number): MarketState {
  return { ...state, book: removeOrders(state.book, (o) => o.id === id) };
}

export function ownOrders({ book }: MarketState): Order[] {
  return [...book.asks, ...book.bids].filter((order) => order.own);
}

export function dayStats({ candles, last }: MarketState) {
  const open = candles[0]!.open;
  return {
    change: (last - open) / open,
    high: Math.max(...candles.map((candle) => candle.high)),
    low: Math.min(...candles.map((candle) => candle.low)),
    volume: candles.reduce((sum, candle) => sum + candle.volume, 0),
  };
}

type Incoming = Omit<Order, "id"> & { keepRest: boolean };

function trade(state: MarketState, { keepRest, ...incoming }: Incoming) {
  const order = { ...incoming, id: state.nextId };
  const { book, fills, rest } = placeOrder(state.book, order);
  const next = record({ ...state, nextId: state.nextId + 1 }, order, fills);
  return {
    state: {
      ...next,
      book: keepRest ? book : removeOrders(book, (o) => o.id === order.id),
    },
    fills,
    rest,
  };
}

/** Adds trades to the chart, and to your list if you were on either side. */
function record(state: MarketState, taker: Order, fills: Fill[]): MarketState {
  if (fills.length === 0) return state;
  let { nextId } = state;
  const own = fills
    .filter(({ maker }) => taker.own || maker.own)
    .map(({ price, amount, maker }) => ({
      id: nextId++,
      side: taker.own ? taker.side : maker.side,
      price,
      amount,
    }));

  const prices = fills.map((fill) => fill.price);
  const current = state.candles.at(-1)!;
  const last = prices.at(-1)!;
  return {
    ...state,
    nextId,
    last,
    latestTrade: {
      id: taker.id,
      amount: totalAmount(fills),
      own: own.length > 0,
    },
    candles: state.candles.with(-1, {
      open: current.open,
      high: Math.max(current.high, ...prices),
      low: Math.min(current.low, ...prices),
      close: last,
      volume: current.volume + totalAmount(fills),
    }),
    ownTrades: [...own.toReversed(), ...state.ownTrades].slice(
      0,
      OWN_TRADES_KEPT,
    ),
  };
}

/** Keeps other traders' orders lined up on both sides of the reference. */
function quote(
  state: MarketState,
  market: Market,
  random: Random,
): MarketState {
  const middle = Math.round(state.reference);
  const wanted = Array.from({ length: LEVELS }, (_, i) => i + 1).flatMap(
    (distance) => [
      { side: "buy" as const, price: middle - distance },
      { side: "sell" as const, price: middle + distance },
    ],
  );
  const key = (o: { side: Side; price: number }) => `${o.side}${o.price}`;
  const wantedKeys = new Set(wanted.map(key));
  const book = removeOrders(
    state.book,
    (order) => !order.own && (!wantedKeys.has(key(order)) || random() < 0.12),
  );
  const present = new Set(
    [...book.bids, ...book.asks].filter((o) => !o.own).map(key),
  );

  // Through the matching rules, so a quote can fill an order you left waiting.
  return wanted
    .filter((level) => !present.has(key(level)))
    .reduce(
      (current, level) =>
        trade(current, {
          ...level,
          amount: randomAmount(market, random),
          own: false,
          keepRest: true,
        }).state,
      { ...state, book },
    );
}

function randomAmount(market: Market, random: Random): number {
  return Math.ceil(market.typicalAmount * (0.08 + 1.8 * random() ** 3));
}

function startSlot(state: MarketState, now: number): MarketState {
  const slot = Math.floor(now / 1000 / CANDLE_SECONDS);
  if (state.slot === null || slot === state.slot) return { ...state, slot };
  const { last } = state;
  const candle = { open: last, high: last, low: last, close: last, volume: 0 };
  return { ...state, slot, candles: [...state.candles.slice(1), candle] };
}

function createHistory(market: Market, random: Random): Candle[] {
  const size = market.startPrice * 0.0022;
  let close = Math.round(market.startPrice * (0.985 + random() * 0.02));
  let trend = 0;
  return Array.from({ length: CANDLES }, () => {
    const open = close;
    trend = trend * 0.85 + normal(random) * size * 0.3;
    const pull = (market.startPrice - open) * 0.03;
    close = Math.round(open + trend + pull + normal(random) * size * 0.7);
    const wick = () => Math.round(random() ** 2 * size * 1.3);
    const move = Math.abs(close - open) / size;
    return {
      open,
      close,
      high: Math.max(open, close) + wick(),
      low: Math.min(open, close) - wick(),
      volume: Math.round(market.typicalAmount * (20 + (random() + move) * 45)),
    };
  });
}
