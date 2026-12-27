import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { renderWithMarkets } from "@/test/render";
import { TradingTerminal } from "../trading-terminal";

// Draws on a canvas, which jsdom doesn't have.
vi.mock("../candle-chart", () => ({ CandleChart: () => null }));

const price = () => screen.getByLabelText("Price (USDT)");
const status = () => screen.getByRole("status").textContent;

it("buys at the best price with a market order", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  await user.click(screen.getByRole("radio", { name: "Market" }));
  expect(screen.queryByLabelText("Price (USDT)")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Buy BTC" }));
  expect(status()).toMatch(/^Bought 0\.2500 BTC at /);
});

it("leaves a limit order waiting at your price", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  await user.click(screen.getByRole("radio", { name: "Sell" }));
  await user.clear(price());
  await user.type(price(), "90000");
  expect(screen.getByText("22,500.00 USDT")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Sell BTC" }));
  expect(status()).toBe("Order placed. 0.2500 BTC waiting in the book.");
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
});

it("fills in a price picked from the book", async () => {
  const user = renderWithMarkets(<TradingTerminal />);
  const row = screen.getAllByRole("button", { name: /^Use price/ })[0]!;
  await user.click(row);
  const shown = row.getAttribute("aria-label")!.replace(/\D/g, "");
  expect(price()).toHaveProperty("value", shown);
});
