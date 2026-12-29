import { z } from "zod";
import type { ValidationKey } from "@/components/form/use-validation-message";
import { AMOUNT_SCALE, type Market } from "./markets";

const key = (value: ValidationKey) => value;

/** Prices this many times above the start price are surely typing mistakes. */
const MAX_PRICE_FACTOR = 10;

export const priceRange = ({ startPrice }: Market) => ({
  min: 1,
  max: startPrice * MAX_PRICE_FACTOR,
});

/** Turns what people type into whole ticks and whole amount units. */
export function ticketSchema(market: Market) {
  const { min, max } = priceRange(market);
  const isWhole = (count: number) => Math.abs(count - Math.round(count)) < 1e-6;

  return z.object({
    type: z.enum(["limit", "market"]),
    side: z.enum(["buy", "sell"]),
    price: z.coerce
      .number({ error: key("priceInvalid") })
      .transform((price) => price / market.tickSize)
      .refine((ticks) => ticks >= min - 1e-6 && ticks <= max, {
        error: key("priceInvalid"),
        abort: true,
      })
      .refine(isWhole, { error: key("priceStep") })
      .transform(Math.round),
    amount: z.coerce
      .number({ error: key("amountInvalid") })
      .transform((amount) => amount * AMOUNT_SCALE)
      .refine((units) => units > 0 && units <= market.maxAmount, {
        error: key("amountInvalid"),
        abort: true,
      })
      .refine((units) => isWhole(units / market.amountStep), {
        error: key("amountStep"),
      })
      .transform(Math.round),
  });
}

export type TicketInput = z.input<ReturnType<typeof ticketSchema>>;
export type TicketOutput = z.output<ReturnType<typeof ticketSchema>>;
