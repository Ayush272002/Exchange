export type Side = "buy" | "sell";

export type Order = {
  id: number;
  side: Side;
  price: number;
  amount: number;
  own: boolean;
};

export type Fill = { price: number; amount: number; maker: Order };

/** Each side is sorted best price first, then oldest first. */
export type Book = { bids: Order[]; asks: Order[] };

export type Execution = { book: Book; fills: Fill[]; rest: number };

export type Level = {
  price: number;
  amount: number;
  /** Everything on offer up to and including this price. */
  total: number;
  own: boolean;
};

/** Matches an order by price, then time. Whatever is left waits in the book. */
export function placeOrder(book: Book, order: Order): Execution {
  const isBuy = order.side === "buy";
  const crosses = (maker: Order) =>
    isBuy ? maker.price <= order.price : maker.price >= order.price;

  const fills: Fill[] = [];
  const opposite: Order[] = [];
  let rest = order.amount;

  for (const maker of isBuy ? book.asks : book.bids) {
    const amount = crosses(maker) ? Math.min(rest, maker.amount) : 0;
    if (amount > 0) fills.push({ price: maker.price, amount, maker });
    rest -= amount;
    if (amount < maker.amount) {
      opposite.push({ ...maker, amount: maker.amount - amount });
    }
  }

  const same = isBuy ? book.bids : book.asks;
  const updated = rest > 0 ? insert(same, { ...order, amount: rest }) : same;
  return {
    book: isBuy
      ? { bids: updated, asks: opposite }
      : { bids: opposite, asks: updated },
    fills,
    rest,
  };
}

export function removeOrders(
  book: Book,
  shouldRemove: (order: Order) => boolean,
): Book {
  const keep = (order: Order) => !shouldRemove(order);
  return { bids: book.bids.filter(keep), asks: book.asks.filter(keep) };
}

/** Groups one side of the book by price, best first. */
export function priceLevels(orders: Order[], count: number): Level[] {
  const levels: Level[] = [];
  let total = 0;
  for (const { price, amount, own } of orders) {
    const last = levels.at(-1);
    if (last?.price !== price && levels.length === count) break;
    total += amount;
    if (last?.price === price) {
      last.amount += amount;
      last.total = total;
      last.own ||= own;
    } else {
      levels.push({ price, amount, total, own });
    }
  }
  return levels;
}

export function totalAmount(items: { amount: number }[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

export function averagePrice(fills: Fill[]): number {
  const value = fills.reduce((sum, f) => sum + f.price * f.amount, 0);
  return value / totalAmount(fills);
}

function insert(orders: Order[], order: Order): Order[] {
  const worse = (other: Order) =>
    order.side === "buy"
      ? other.price < order.price
      : other.price > order.price;
  const index = orders.findIndex(worse);
  return index === -1 ? [...orders, order] : orders.toSpliced(index, 0, order);
}
