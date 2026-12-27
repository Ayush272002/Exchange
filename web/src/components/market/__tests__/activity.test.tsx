import { screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderWithMarkets } from "@/test/render";
import { useMarkets } from "../markets-provider";
import type { Ticket } from "@/lib/market/simulation";
import { Activity } from "../activity";

function PlaceOrder(ticket: Ticket) {
  const { submit } = useMarkets();
  return <button onClick={() => submit(ticket)}>Place order</button>;
}

const list = (name: string) => within(screen.getByRole("region", { name }));

it("lists a waiting order until it's cancelled", async () => {
  const user = renderWithMarkets(
    <>
      <PlaceOrder type="limit" side="sell" price={90_000} amount={2_500} />
      <Activity />
    </>,
  );
  const empty = "Limit orders wait here until someone takes the other side.";
  expect(list("Open orders").getByText(empty)).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(list("Open orders").getByText("90,000")).toBeTruthy();

  await user.click(
    screen.getByRole("button", {
      name: "Cancel order: Sell 0.2500 BTC at 90,000",
    }),
  );
  expect(list("Open orders").getByText(empty)).toBeTruthy();
});

it("lists your trades", async () => {
  const user = renderWithMarkets(
    <>
      <PlaceOrder type="market" side="buy" price={0} amount={1} />
      <Activity />
    </>,
  );
  await user.click(screen.getByRole("button", { name: "Place order" }));
  expect(list("Your trades").getByText("0.0001 BTC")).toBeTruthy();
  expect(list("Open orders").queryByRole("listitem")).toBeNull();
});
