"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMarkets } from "./markets-provider";
import type { Market } from "@/lib/market/markets";
import {
  type TicketInput,
  type TicketOutput,
  ticketSchema,
} from "@/lib/market/schema";
import { priceInput } from "./use-market-format";
import { PortfolioPanels } from "@/components/portfolio/portfolio-panels";
import { usePlaceOrder } from "@/components/portfolio/use-place-order";
import { OrderBook } from "./order-book";
import type { SentOrder } from "./order-status";
import { OrderTicket } from "./order-ticket";
import { TerminalFrame } from "./terminal-frame";

/** The screen for placing orders. The orders are real, the market around them is simulated. */
export function TradingTerminal() {
  const { selected, state } = useMarkets();
  // A new form for each market, starting at its price.
  return <Desk key={selected.id} market={selected} last={state.last} />;
}

function Desk({ market, last }: { market: Market; last: number }) {
  const t = useTranslations("Market");
  const placeOrder = usePlaceOrder();
  const [sent, setSent] = useState<SentOrder>();
  const form = useForm<TicketInput, unknown, TicketOutput>({
    resolver: zodResolver(ticketSchema(market)),
    defaultValues: {
      type: "limit",
      side: "buy",
      price: priceInput(market, last),
      amount: market.base === "BTC" ? "0.25" : "4",
    },
  });

  const onSubmit = form.handleSubmit(async ({ side, price, amount }) => {
    setSent(undefined);
    const order = { market, side, price, amount };
    setSent({ ...order, outcome: await placeOrder(order) });
  });

  function pickPrice(ticks: number) {
    form.setValue("type", "limit");
    form.setValue("price", priceInput(market, ticks), { shouldValidate: true });
  }

  return (
    <TerminalFrame
      label={t("terminal")}
      book={<OrderBook onPickPrice={pickPrice} />}
      side={<OrderTicket form={form} sent={sent} onSubmit={onSubmit} />}
    >
      <PortfolioPanels />
    </TerminalFrame>
  );
}
