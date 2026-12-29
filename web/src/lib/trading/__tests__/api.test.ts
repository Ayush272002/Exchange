import { afterEach, expect, it, vi } from "vitest";
import { apiGet, apiPost } from "@/lib/api-client";
import { markets } from "@/lib/market/markets";
import { loadPortfolio, placeOrder } from "../api";

vi.mock("@/lib/api-client");
afterEach(() => vi.resetAllMocks());

const [btc, eth, ethBtc] = markets;

it.each([
  [btc, 64_200, 2_500, "BTC_USDT", "64200", "0.2500"],
  [eth, 31_803, 700, "ETH_USDT", "3180.3", "0.0700"],
  [ethBtc, 4_953, 10, "ETH_BTC", "0.04953", "0.0010"],
])(
  "sends exact decimals as text for $id",
  async (market, price, amount, instrument, priceText, quantity) => {
    await placeOrder("id-1", { market, side: "sell", price, amount });
    expect(apiPost).toHaveBeenCalledWith("/api/v1/orders", {
      json: {
        clientOrderId: "id-1",
        instrument,
        side: "SELL",
        price: priceText,
        quantity,
      },
    });
  },
);

const order = {
  id: "6b7c0f0e-3c8e-4c57-9d58-0d5a4c3f1a11",
  instrument: "ETH_BTC",
  side: "BUY",
  price: "0.04953",
  quantity: "0.001",
  status: "PENDING",
};

const answerWith = (balances: unknown, orders: unknown) =>
  vi
    .mocked(apiGet)
    .mockImplementation(async (path) =>
      path.endsWith("balances") ? balances : orders,
    );

it("reads your balances and orders", async () => {
  answerWith([{ asset: "BTC", available: "0.5", reserved: "0" }], [order]);
  expect(await loadPortfolio()).toEqual({
    balances: [{ asset: "BTC", available: 0.5, reserved: 0 }],
    orders: [
      {
        ...order,
        instrument: "ETH-BTC",
        side: "buy",
        price: 0.04953,
        quantity: 0.001,
      },
    ],
  });
});

it.each([{ status: "LOST" }, { price: "abc" }, { instrument: "DOGE_USDT" }])(
  "refuses an answer it doesn't understand: %o",
  async (change) => {
    answerWith([], [{ ...order, ...change }]);
    await expect(loadPortfolio()).rejects.toThrow();
  },
);
