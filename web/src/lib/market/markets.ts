/** Prices are whole ticks and amounts are ten-thousandths of the base asset. */
export type Market = {
  id: MarketId;
  base: Asset;
  quote: Asset;
  /** Size of one tick in the quote asset. */
  tickSize: number;
  priceDecimals: number;
  startPrice: number;
  /** Roughly how much waits at one price. */
  typicalAmount: number;
  maxAmount: number;
  /** The smallest step an amount can move in, as in the backend. */
  amountStep: number;
};

export type Asset = "BTC" | "ETH" | "USDT";

export const AMOUNT_SCALE = 10_000;

export const markets = [
  {
    id: "BTC-USDT",
    base: "BTC",
    quote: "USDT",
    tickSize: 1,
    priceDecimals: 0,
    startPrice: 64_200,
    typicalAmount: 3_600,
    maxAmount: 50_000,
    amountStep: 1,
  },
  {
    id: "ETH-USDT",
    base: "ETH",
    quote: "USDT",
    tickSize: 0.1,
    priceDecimals: 1,
    startPrice: 31_800,
    typicalAmount: 62_000,
    maxAmount: 1_000_000,
    amountStep: 1,
  },
  {
    id: "ETH-BTC",
    base: "ETH",
    quote: "BTC",
    tickSize: 0.00001,
    priceDecimals: 5,
    startPrice: 4_953,
    typicalAmount: 48_000,
    maxAmount: 1_000_000,
    amountStep: 10,
  },
] as const satisfies Market[];

export type MarketId = "BTC-USDT" | "ETH-USDT" | "ETH-BTC";
