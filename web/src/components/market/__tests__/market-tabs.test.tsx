import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderWithMarkets } from "@/test/render";
import { MarketTabs } from "../market-tabs";

const pressed = () =>
  screen
    .getAllByRole("button")
    .filter((tab) => tab.getAttribute("aria-pressed") === "true");

it("opens a market and puts it in the address", async () => {
  const user = renderWithMarkets(<MarketTabs />);
  expect(pressed()).toEqual([
    screen.getByRole("button", { name: /BTC\/USDT/ }),
  ]);

  const ethBtc = screen.getByRole("button", { name: /ETH\/BTC/ });
  await user.click(ethBtc);
  expect(pressed()).toEqual([ethBtc]);
  expect(window.location.pathname).toBe("/trade/eth-btc");
});
