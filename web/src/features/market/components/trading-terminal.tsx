"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { useMarkets } from "../markets-provider";
import type { Market } from "../model/markets";
import { type TicketInput, type TicketOutput, ticketSchema } from "../schema";
import { priceInput } from "../use-market-format";
import { Activity } from "./activity";
import { CandleChart } from "./candle-chart";
import { MarketStats } from "./market-stats";
import { OrderBook } from "./order-book";
import { OrderTicket } from "./order-ticket";

/** A working exchange screen. It runs entirely in the browser. */
export function TradingTerminal() {
  const t = useTranslations("Market");
  const { selected, state } = useMarkets();

  return (
    <section id="trade" aria-label={t("terminal")}>
      <div className="edge-light relative overflow-hidden panel shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)]">
        <TradeLights key={`${selected.id}-${state.latestTrade?.id}`} />
        <MarketStats />
        <div className="grid lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_300px_300px]">
          <CandleChart />
          {/* A new form for each market, starting at its price. */}
          <Desk key={selected.id} market={selected} last={state.last} />
        </div>
        <Activity />
      </div>
    </section>
  );
}

/** The same two lights, along the top edge. Quicker, to finish before the next trade. */
function TradeLights() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-1 flex h-0.5 motion-reduce:hidden"
    >
      <span className="flex-1 animate-[meet_750ms_ease-in_both] bg-linear-to-l from-white via-up via-15% to-transparent to-60% [--from:-100%]" />
      <span className="flex-1 animate-[meet_750ms_ease-in_both] bg-linear-to-r from-white via-down via-15% to-transparent to-60% [--from:100%]" />
    </div>
  );
}

/** The book and the ticket, which share the price you pick. */
function Desk({ market, last }: { market: Market; last: number }) {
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
    <>
      <div className="border-t max-lg:order-1 lg:border-t-0 lg:border-l">
        <OrderBook onPickPrice={pickPrice} />
      </div>
      <div className="border-t max-xl:lg:col-span-2 xl:border-t-0 xl:border-l">
        <OrderTicket form={form} onSubmit={form.handleSubmit(submit)} />
      </div>
    </>
  );
}
