import { expect, it } from "vitest";
import { afterLogin } from "../after-login";

it("goes back to the page that asked for a login", () => {
  expect(afterLogin("?next=/trade/eth-btc")).toBe("/trade/eth-btc");
  expect(afterLogin("?next=%2Faccount")).toBe("/account");
});

it.each(["", "?next=", "?next=//evil.example", "?next=https://evil.example"])(
  "opens trading for %j",
  (query) => expect(afterLogin(query)).toBe("/trade/btc-usdt"),
);
