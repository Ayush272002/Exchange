"use client";

import { useTranslations } from "next-intl";
import type { FormEventHandler } from "react";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { useMarkets } from "./markets-provider";
import type { Market } from "@/lib/market/markets";
import type { MarketState } from "@/lib/market/simulation";
import {
  priceRange,
  type TicketInput,
  type TicketOutput,
  ticketSchema,
} from "@/lib/market/schema";
import { priceInput, useMarketFormat } from "./use-market-format";
import { OrderStatus } from "./order-status";
import { Segmented } from "./segmented";

export type TicketForm = UseFormReturn<TicketInput, unknown, TicketOutput>;

type OrderTicketProps = { form: TicketForm; onSubmit: FormEventHandler };

export function OrderTicket({ form, onSubmit }: OrderTicketProps) {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();
  const format = useMarketFormat(selected);
  const values = useWatch({ control: form.control });
  const isMarket = values.type === "market";
  const range = priceRange(selected);
  const asset = selected.base;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label={t("terminal")}
      className="flex flex-col gap-4 p-5"
    >
      <Segmented
        legend={t("side")}
        field={form.register("side")}
        options={[
          {
            value: "buy",
            label: t("buy"),
            checkedClass: "has-checked:bg-up has-checked:text-on-trade",
          },
          {
            value: "sell",
            label: t("sell"),
            checkedClass: "has-checked:bg-down has-checked:text-on-trade",
          },
        ]}
      />
      <Segmented
        legend={t("orderType")}
        field={form.register("type", {
          // A hidden mistake in the price must not block a market order.
          onChange: () =>
            form.setValue("price", priceInput(selected, state.last), {
              shouldValidate: true,
            }),
        })}
        options={[
          { value: "limit", label: t("limit") },
          { value: "market", label: t("market") },
        ]}
      />
      {isMarket ? (
        <p className="flex h-19 flex-col justify-center rounded-lg border border-dashed px-3 text-sm text-muted-foreground">
          {t("price", { asset: selected.quote })}
          <span className="mt-0.5 text-base text-foreground">
            {t("bestPrice")}
          </span>
        </p>
      ) : (
        <FormField
          control={form.control}
          name="price"
          label={t("price", { asset: selected.quote })}
          inputMode="decimal"
          autoComplete="off"
          errorValues={{
            min: format.price(range.min),
            max: format.price(range.max),
            step: format.price(1),
          }}
        />
      )}
      <FormField
        control={form.control}
        name="amount"
        label={t("amount", { asset })}
        inputMode="decimal"
        autoComplete="off"
        errorValues={{
          maxAmount: `${format.volume(selected.maxAmount)} ${asset}`,
        }}
      />
      <p className="flex justify-between text-sm text-muted-foreground">
        {t("orderValue")}
        <span className="text-foreground tabular-nums">
          {orderValue(selected, state, values, format)} {selected.quote}
        </span>
      </p>
      <Button
        type="submit"
        size="lg"
        variant={values.side === "sell" ? "sell" : "buy"}
      >
        {t(values.side === "sell" ? "submitSell" : "submitBuy", { asset })}
      </Button>
      <OrderStatus />
    </form>
  );
}

function orderValue(
  market: Market,
  state: MarketState,
  values: Partial<TicketInput>,
  format: ReturnType<typeof useMarketFormat>,
): string {
  const ticket = ticketSchema(market).safeParse(values).data;
  if (!ticket) return "–";
  const price = ticket.type === "market" ? state.last : ticket.price;
  return format.value(price, ticket.amount);
}
