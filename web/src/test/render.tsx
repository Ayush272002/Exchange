import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { MarketsProvider } from "@/components/market/markets-provider";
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

/** Adds the simulated markets, holding still so prices can be relied on. */
export function renderWithMarkets(ui: ReactNode) {
  // The simulation pauses in hidden tabs.
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  return renderWithText(<MarketsProvider>{ui}</MarketsProvider>);
}
