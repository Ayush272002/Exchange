import { describe, expect, it } from "vitest";
import { markets } from "./model/markets";
import { ticketSchema } from "./schema";

const [btc, eth, ethBtc] = markets;
const ticket = { type: "limit", side: "buy", amount: "0.5" };
const parse = (market: (typeof markets)[number], values: object) =>
  ticketSchema(market).safeParse({ ...ticket, ...values });

describe("ticketSchema", () => {
  it.each([
    [btc, "64200", 64_200],
    [eth, "3180.3", 31_803],
    [ethBtc, "0.04953", 4_953],
  ])("reads prices as ticks", (market, price, ticks) => {
    expect(parse(market, { price }).data).toMatchObject({
      price: ticks,
      amount: 5_000,
    });
  });

  it.each([
    [{ price: "64200.5" }, "priceStep"],
    [{ price: "0" }, "priceInvalid"],
    [{ price: "abc" }, "priceInvalid"],
    [{ price: "64200", amount: "0" }, "amountInvalid"],
    [{ price: "64200", amount: "6" }, "amountInvalid"],
  ])("rejects %o", (values, message) => {
    expect(parse(btc, values).error?.issues.map((i) => i.message)).toEqual([
      message,
    ]);
  });
});
