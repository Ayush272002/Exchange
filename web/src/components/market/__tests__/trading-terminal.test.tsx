import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-client";
import { markets } from "@/lib/market/markets";
import { loadPortfolio, placeOrder } from "@/lib/trading/api";
import type { Portfolio } from "@/lib/trading/schemas";
import { renderWithMarkets } from "@/test/render";
import { TradingTerminal } from "../trading-terminal";

vi.mock("@/lib/trading/api");
// Draws on a canvas, which jsdom doesn't have.
vi.mock("../candle-chart", () => ({ CandleChart: () => null }));

const price = () => screen.getByLabelText("Price (USDT)");
const status = () => screen.getByRole("status").textContent;

const portfolio: Portfolio = {
  balances: [{ asset: "USDT", available: 83_950, reserved: 16_050 }],
  orders: [
    {
      id: "1",
      instrument: "BTC-USDT",
      side: "buy",
      price: 64_200,
      quantity: 0.25,
      status: "PENDING",
    },
  ],
};
const buy = () => screen.getByRole("button", { name: "Buy BTC" });
const sentIds = () => vi.mocked(placeOrder).mock.calls.map(([id]) => id);

async function openTerminal() {
  const user = renderWithMarkets(<TradingTerminal />);
  await user.clear(price());
  await user.type(price(), "64200");
  return user;
}

beforeEach(() => {
  vi.mocked(placeOrder).mockReset().mockResolvedValue();
  vi.mocked(loadPortfolio).mockReset().mockResolvedValue(portfolio);
});

it("places an order, then shows it and what is left", async () => {
  const user = await openTerminal();
  expect(screen.getByText("16,050.00 USDT")).toBeTruthy();
  await user.click(buy());

  expect(status()).toBe("Order placed. 16,050.00 USDT is set aside for it.");
  expect(placeOrder).toHaveBeenCalledWith(expect.any(String), {
    market: markets[0],
    side: "buy",
    price: 64_200,
    amount: 2_500,
  });
  const orders = within(screen.getByRole("region", { name: "Your orders" }));
  expect(orders.getByText("Pending")).toBeTruthy();
  expect(screen.getAllByText("83,950 USDT")).toHaveLength(2);
});

it("shows what you can spend on each side", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  const form = within(screen.getByRole("form"));
  expect(form.getByText("100,000 USDT")).toBeTruthy();
  await user.click(screen.getByRole("radio", { name: "Sell" }));
  expect(form.getByText("1 BTC")).toBeTruthy();
});

it("uses a new ID for each order", async () => {
  const user = await openTerminal();
  await user.click(buy());
  await user.click(buy());
  expect(new Set(sentIds()).size).toBe(2);
});

it.each([new TypeError("Failed to fetch"), new ApiError(500)])(
  "reuses the ID when the same order is sent again after %s",
  async (error) => {
    vi.mocked(placeOrder).mockRejectedValueOnce(error);
    const user = await openTerminal();
    await user.click(buy());
    expect(status()).toMatch(/won't be placed twice/);
    await user.click(buy());
    expect(status()).toMatch(/^Order placed/);
    const [first, second] = sentIds();
    expect(second).toBe(first);

    await user.click(buy());
    expect(sentIds()[2]).not.toBe(first);
  },
);

it("uses a new ID when the order changed after a lost answer", async () => {
  vi.mocked(placeOrder).mockRejectedValueOnce(new ApiError(500));
  const user = await openTerminal();
  await user.click(buy());
  await user.type(price(), "{Backspace}1");
  await user.click(buy());
  expect(new Set(sentIds()).size).toBe(2);
});

it.each([
  [422, "You don't have enough USDT for this order."],
  [400, "The server didn't accept this order. Check it and try again."],
])("explains a %i", async (code, message) => {
  vi.mocked(placeOrder).mockRejectedValueOnce(new ApiError(code));
  const user = await openTerminal();
  await user.click(buy());
  expect(status()).toBe(message);
  expect(loadPortfolio).not.toHaveBeenCalled();
});

it("sends one order however often you click", async () => {
  const answer = Promise.withResolvers<void>();
  vi.mocked(placeOrder).mockReturnValueOnce(answer.promise);
  const user = await openTerminal();
  await user.click(buy());
  await user.click(buy());
  await user.type(price(), "{Enter}");
  answer.resolve();
  await waitFor(() => expect(status()).toMatch(/^Order placed/));
  expect(placeOrder).toHaveBeenCalledTimes(1);
});

it("still says the order is in when the new balances can't be fetched", async () => {
  vi.mocked(loadPortfolio).mockRejectedValueOnce(new ApiError(500));
  const user = await openTerminal();
  await user.click(buy());
  expect(status()).toMatch(/^Order placed/);
});

it("shows market orders as not available yet", () => {
  renderWithMarkets(<TradingTerminal />);
  expect(screen.getByRole("radio", { name: "Market" })).toHaveProperty(
    "disabled",
    true,
  );
});

it("explains a wrong price or amount and places nothing", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  await user.clear(price());
  await user.type(price(), "100.5");
  await user.clear(screen.getByLabelText("Amount (BTC)"));
  await user.type(screen.getByLabelText("Amount (BTC)"), "6");
  await user.click(screen.getByRole("button", { name: "Buy BTC" }));
  expect(screen.getByText("Prices move in steps of 1.")).toBeTruthy();
  expect(screen.getByText("Enter an amount up to 5 BTC.")).toBeTruthy();
  expect(status()).toBe("Select a price in the book to use it.");
  expect(placeOrder).not.toHaveBeenCalled();
});

it("fills in a price picked from the book", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  const row = screen.getAllByRole("button", { name: /^Use price/ })[0]!;
  await user.click(row);
  const shown = row.getAttribute("aria-label")!.replace(/\D/g, "");
  expect(price()).toHaveProperty("value", shown);
});
