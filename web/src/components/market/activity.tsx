"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useMarkets } from "./markets-provider";
import type { Side } from "@/lib/market/book";
import { ownOrders } from "@/lib/market/simulation";
import { useMarketFormat } from "./use-market-format";

/** What you have waiting, and what has already traded. */
export function Activity() {
  const t = useTranslations("Market");
  const { selected, state, cancel } = useMarkets();
  const format = useMarketFormat(selected);
  const asset = selected.base;

  return (
    <div className="grid border-t md:grid-cols-2 md:divide-x">
      <ActivityList title={t("openOrders")} empty={t("openOrdersEmpty")}>
        {ownOrders(state).map(({ id, side, price, amount }) => (
          <ActivityRow
            key={id}
            side={side}
            price={format.price(price)}
            amount={`${format.amount(amount)} ${asset}`}
          >
            <button
              type="button"
              onClick={() => cancel(id)}
              aria-label={t("cancelLabel", {
                side: t(side),
                amount: format.amount(amount),
                asset,
                price: format.price(price),
              })}
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              {t("cancel")}
            </button>
          </ActivityRow>
        ))}
      </ActivityList>
      <ActivityList title={t("trades")} empty={t("tradesEmpty")}>
        {state.ownTrades.map(({ id, side, price, amount }) => (
          <ActivityRow
            key={id}
            side={side}
            price={format.price(price)}
            amount={`${format.amount(amount)} ${asset}`}
          >
            <span className="text-muted-foreground tabular-nums">
              {format.value(price, amount)} {selected.quote}
            </span>
          </ActivityRow>
        ))}
      </ActivityList>
    </div>
  );
}

type ActivityListProps = {
  title: string;
  empty: string;
  children: ReactNode[];
};

function ActivityList({ title, empty, children }: ActivityListProps) {
  return (
    <section
      aria-label={title}
      className="min-w-0 py-4 max-md:not-first:border-t"
    >
      <h2 className="px-5 text-sm font-medium">
        {title}
        {children.length > 0 && (
          <span className="ml-2 text-muted-foreground">{children.length}</span>
        )}
      </h2>
      {children.length > 0 ? (
        // Focusable, so the keyboard can scroll it.
        <ul
          tabIndex={0}
          aria-label={title}
          className="mt-2 h-32 overflow-y-auto"
        >
          {children}
        </ul>
      ) : (
        <p className="mt-2 h-32 px-5 text-sm text-muted-foreground">{empty}</p>
      )}
    </section>
  );
}

type ActivityRowProps = {
  side: Side;
  price: string;
  amount: string;
  children: ReactNode;
};

function ActivityRow({ side, price, amount, children }: ActivityRowProps) {
  const t = useTranslations("Market");
  return (
    <li className="grid grid-cols-[4.5rem_1fr_1.3fr_1.3fr] gap-2 px-5 py-1.5 text-sm max-sm:grid-cols-[3.5rem_1fr_1.3fr_auto]">
      <span
        className={cn("font-medium", side === "buy" ? "text-up" : "text-down")}
      >
        {t(side)}
      </span>
      <span className="tabular-nums">{price}</span>
      <span className="tabular-nums">{amount}</span>
      <span className="text-right">{children}</span>
    </li>
  );
}
