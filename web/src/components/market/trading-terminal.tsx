"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { useMarkets } from "./markets-provider";
import type { Market } from "@/lib/market/markets";
import {
  type TicketInput,
  type TicketOutput,
  ticketSchema,
} from "@/lib/market/schema";
import { priceInput } from "./use-market-format";
import { Activity } from "./activity";
import { OrderBook } from "./order-book";
import { OrderTicket } from "./order-ticket";
import { TerminalFrame } from "./terminal-frame";

/** The screen for placing orders. For now it runs entirely in the browser. */
export function TradingTerminal() {
  const { selected, state } = useMarkets();
  // A new form for each market, starting at its price.
  return <Desk key={selected.id} market={selected} last={state.last} />;
}

function Desk({ market, last }: { market: Market; last: number }) {
  const t = useTranslations("Market");
  const { submit } = useMarkets();
  const form = useForm<TicketInput, unknown, TicketOutput>({
    resolver: zodResolver(ticketSchema(market)),
    defaultValues: {
      type: "limit",
      side: "buy",
      price: priceInput(market, last),
      amount: market.base === "BTC" ? "0.25" : "4",
    },
  });

  function pickPrice(ticks: number) {
    form.setValue("type", "limit");
    form.setValue("price", priceInput(market, ticks), { shouldValidate: true });
  }

  return (
    <TerminalFrame
      label={t("terminal")}
      book={<OrderBook onPickPrice={pickPrice} />}
      side={<OrderTicket form={form} onSubmit={form.handleSubmit(submit)} />}
    >
      <Activity />
    </TerminalFrame>
  );
}
