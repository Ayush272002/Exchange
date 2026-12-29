import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { MarketsProvider } from "@/components/market/markets-provider";
import { PortfolioProvider } from "@/components/portfolio/portfolio-provider";
import type { Portfolio } from "@/lib/trading/schemas";
import messages from "@/i18n/messages/en.json";

/** Renders with the site's real text. Returns a user who can click and type. */
export function renderWithText(ui: ReactNode) {
  render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      {ui}
    </NextIntlClientProvider>,
  );
  return userEvent.setup();
}

export const startingPortfolio: Portfolio = {
  balances: [
    { asset: "BTC", available: 1, reserved: 0 },
    { asset: "USDT", available: 100_000, reserved: 0 },
  ],
  orders: [],
};

/** Adds your portfolio and the simulated markets, holding still so prices can be relied on. */
export function renderWithMarkets(ui: ReactNode) {
  // The simulation pauses in hidden tabs.
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  return renderWithText(
    <PortfolioProvider initial={startingPortfolio}>
      <MarketsProvider>{ui}</MarketsProvider>
    </PortfolioProvider>,
  );
}
