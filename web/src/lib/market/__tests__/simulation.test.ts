import { describe, expect, it } from "vitest";
import { totalAmount } from "../book";
import { markets } from "../markets";
import {
  cancelOrder,
  createMarket,
  dayStats,
  type MarketState,
  ownOrders,
  step,
  submitOrder,
} from "../simulation";

const NOW = Date.UTC(2026, 0, 1);

const run = (state: MarketState, steps: number, market = markets[0]) =>
  Array.from({ length: steps }).reduce<MarketState>(
    (current, _, i) => step(current, market, i, NOW + i * 800),
    state,
  );

describe.each(markets)("$id", (market) => {
  it("stays a sensible market for a long time", () => {
    let state = createMarket(market, 1);
    for (let i = 0; i < 5_000; i++) {
      state = step(state, market, i, NOW + i * 800);
      const { bids, asks } = state.book;
      expect(bids[0]!.price).toBeLessThan(asks[0]!.price);
    }
    expect(state.last).toBeGreaterThan(market.startPrice * 0.8);
    expect(state.last).toBeLessThan(market.startPrice * 1.2);
    expect(state.book.bids.length).toBeLessThanOrEqual(16);
    expect(state.candles).toHaveLength(96);
    for (const { open, high, low, close } of state.candles) {
      expect(high).toBeGreaterThanOrEqual(Math.max(open, close));
      expect(low).toBeLessThanOrEqual(Math.min(open, close));
    }
  });
});

describe("your orders", () => {
  const start = createMarket(markets[0], 1);

  it("fills a market order and never leaves it waiting", () => {
    const available = totalAmount(start.book.asks);
    const state = submitOrder(start, {
      type: "market",
      side: "buy",
      price: 0,
      amount: available + 5,
    });
    expect(state.result).toMatchObject({ filled: available, resting: 0 });
    expect(ownOrders(state)).toEqual([]);
    expect(totalAmount(state.ownTrades)).toBe(available);
  });

  it("keeps a limit order waiting until the market reaches it", () => {
    const price = start.book.asks[0]!.price + 2;
    let state = submitOrder(start, {
      type: "limit",
      side: "sell",
      price,
      amount: 100,
    });
    expect(state.result).toMatchObject({ filled: 0, resting: 100 });
    expect(ownOrders(state)).toHaveLength(1);

    state = run(state, 2_000);
    expect(ownOrders(state)).toEqual([]);
    expect(totalAmount(state.ownTrades)).toBe(100);
    expect(state.ownTrades.every((t) => t.price === price)).toBe(true);
  });

  it("can be cancelled", () => {
    const waiting = submitOrder(start, {
      type: "limit",
      side: "sell",
      price: start.last * 2,
      amount: 100,
    });
    const [order] = ownOrders(waiting);
    expect(ownOrders(cancelOrder(waiting, order!.id))).toEqual([]);
  });
});

describe("the list of trades", () => {
  const start = createMarket(markets[0], 1);

  it("adds up everything your order filled", () => {
    const best = start.book.asks[0]!;
    const { trades } = submitOrder(start, {
      type: "market",
      side: "buy",
      price: 0,
      amount: best.amount + 1,
    });
    expect(trades[0]).toMatchObject({
      side: "buy",
      amount: best.amount + 1,
      own: true,
    });
  });

  it("stays the same when an order only waits", () => {
    const { trades } = submitOrder(start, {
      type: "limit",
      side: "buy",
      price: start.last - 10,
      amount: 5,
    });
    expect(trades).toBe(start.trades);
  });

  it("grows from the top when others trade, up to a limit", () => {
    const { trades } = run(start, 50);
    expect(trades[0]!.id).toBeGreaterThan(0);
    expect(trades).toHaveLength(start.trades.length);
    expect(new Set(trades.map(({ id }) => id)).size).toBe(trades.length);
  });
});

it("starts a new candle when the next quarter of an hour begins", () => {
  const first = step(createMarket(markets[0], 1), markets[0], 1, NOW);
  const later = step(first, markets[0], 2, NOW + 15 * 60_000);
  expect(later.slot).toBe(first.slot! + 1);
  expect(later.candles).toHaveLength(96);
  expect(later.candles.at(-2)).toEqual(first.candles.at(-1));
});

it("sums up the day", () => {
  const state = createMarket(markets[0], 1);
  const stats = dayStats(state);
  expect(stats.high).toBeGreaterThan(stats.low);
  expect(stats.change).toBeCloseTo(state.last / state.candles[0]!.open - 1);
});
