import { describe, expect, it } from "vitest";
import { markets } from "../markets";
import { ticketSchema } from "../schema";

const [btc, eth, ethBtc] = markets;
const ticket = { type: "limit", side: "buy", amount: "0.5" };
const parse = (market: (typeof markets)[number], values: object) =>
  ticketSchema(market).safeParse({ ...ticket, ...values });

it("only takes amounts the backend can hold", () => {
  const ethInBtc = (amount: string) =>
    parse(ethBtc, { price: "0.04953", amount });
  expect(ethInBtc("0.001").data?.amount).toBe(10);
  expect(ethInBtc("0.0015").error?.issues[0]?.message).toBe("amountStep");
  // Never rounded to something nobody asked for.
  const btcAmount = (amount: string) => parse(btc, { price: "64200", amount });
  expect(btcAmount("0.0007").data?.amount).toBe(7);
  expect(btcAmount("0.00015").error?.issues[0]?.message).toBe("amountStep");
  expect(btcAmount("0.00001").error?.issues[0]?.message).toBe("amountStep");
});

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
