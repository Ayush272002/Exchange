import { screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import type { Order } from "@/lib/trading/schemas";
import { renderWithText } from "@/test/render";
import { BalanceList } from "../balance-list";
import { OrderList } from "../order-list";

const order: Order = {
  id: "1",
  instrument: "ETH-BTC",
  side: "sell",
  price: 0.04953,
  quantity: 0.001,
  status: "PENDING",
};

it("shows each order in its own market's assets", () => {
  renderWithText(<OrderList orders={[order]} />);
  expect(screen.getByRole("listitem").textContent).toBe(
    "SellETH/BTC0.001 ETHat 0.04953 BTCPendingCancel",
  );
});

it("shows Cancel only on waiting orders, and not usable yet", () => {
  const statuses = [
    "PENDING",
    "OPEN",
    "FILLED",
    "CANCELLED",
    "REJECTED",
  ] as const;
  renderWithText(
    <OrderList
      orders={statuses.map((status) => ({ ...order, id: status, status }))}
    />,
  );
  const cancels = screen
    .getAllByRole("listitem")
    .map((row) => within(row).queryByRole("button", { name: "Cancel" }));
  expect(cancels.map(Boolean)).toEqual([true, true, false, false, false]);
  expect(cancels[0]).toHaveProperty("disabled", true);
});

it("shows what you can spend and what is set aside", () => {
  renderWithText(
    <BalanceList
      balances={[
        { asset: "USDT", available: 83_943.3299, reserved: 0.00000001 },
      ]}
    />,
  );
  expect(screen.getByRole("listitem").textContent).toBe(
    "USDT83,943.3299 USDTSet aside: 0.00000001 USDT",
  );
});

it("says so when there is nothing to show", () => {
  renderWithText(
    <>
      <OrderList orders={[]} />
      <BalanceList balances={[]} />
    </>,
  );
  expect(screen.getByText("Orders you place will show up here.")).toBeTruthy();
  expect(screen.getByText("There are no funds in this account.")).toBeTruthy();
});
