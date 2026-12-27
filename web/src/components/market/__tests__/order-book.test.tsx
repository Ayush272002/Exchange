import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { renderWithMarkets } from "@/test/render";
import { OrderBook } from "../order-book";

it("is only for looking at unless prices can be picked", () => {
  renderWithMarkets(<OrderBook />);
  expect(screen.getByRole("region", { name: "Order book" })).toBeTruthy();
  expect(screen.queryAllByRole("button")).toEqual([]);
});

it("passes on the price that was picked", async () => {
  const onPickPrice = vi.fn();
  const user = renderWithMarkets(<OrderBook onPickPrice={onPickPrice} />);
  const row = screen.getAllByRole("button", { name: /^Use price/ })[0]!;
  await user.click(row);

  const shown = row.getAttribute("aria-label")!.replace(/\D/g, "");
  expect(onPickPrice).toHaveBeenCalledExactlyOnceWith(Number(shown));
});
