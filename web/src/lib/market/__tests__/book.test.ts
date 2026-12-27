import { describe, expect, it } from "vitest";
import {
  averagePrice,
  type Book,
  type Order,
  placeOrder,
  priceLevels,
  type Side,
  totalAmount,
} from "../book";

let id = 0;
const order = (side: Side, price: number, amount: number): Order => ({
  id: id++,
  side,
  price,
  amount,
  own: false,
});

const book: Book = {
  bids: [order("buy", 90, 5), order("buy", 80, 5)],
  asks: [order("sell", 100, 3), order("sell", 100, 4), order("sell", 110, 5)],
};
const amounts = (items: { price: number; amount: number }[]) =>
  items.map(({ price, amount }) => [price, amount]);

describe("placeOrder", () => {
  it("takes the best price first, then the oldest order", () => {
    const { fills, rest, book: after } = placeOrder(book, order("buy", 110, 8));
    expect(amounts(fills)).toEqual([
      [100, 3],
      [100, 4],
      [110, 1],
    ]);
    expect(fills[0]!.maker.id).toBe(book.asks[0]!.id);
    expect(rest).toBe(0);
    expect(amounts(after.asks)).toEqual([[110, 4]]);
    expect(after.bids).toEqual(book.bids);
  });

  it("never trades past the limit price", () => {
    const { fills, rest, book: after } = placeOrder(book, order("buy", 100, 9));
    expect(totalAmount(fills)).toBe(7);
    expect(rest).toBe(2);
    expect(amounts(after.bids)[0]).toEqual([100, 2]);
  });

  it("matches sells against the highest bid", () => {
    const { fills } = placeOrder(book, order("sell", 80, 6));
    expect(amounts(fills)).toEqual([
      [90, 5],
      [80, 1],
    ]);
  });

  it("queues behind older orders at the same price", () => {
    const mine = order("buy", 90, 1);
    const { book: after } = placeOrder(book, mine);
    expect(after.bids[1]!.id).toBe(mine.id);
  });
});

it("groups the book by price with running totals", () => {
  expect(priceLevels(book.asks, 5)).toEqual([
    { price: 100, amount: 7, total: 7, own: false },
    { price: 110, amount: 5, total: 12, own: false },
  ]);
  expect(priceLevels(book.asks, 1)).toHaveLength(1);
});

it("weights the average price by amount", () => {
  const { fills } = placeOrder(book, order("buy", 110, 8));
  expect(averagePrice(fills)).toBe((100 * 7 + 110) / 8);
});
