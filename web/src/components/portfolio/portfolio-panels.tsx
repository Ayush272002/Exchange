"use client";

import { useTranslations } from "next-intl";
import { BalanceList } from "./balance-list";
import { OrderList } from "./order-list";
import { usePortfolio } from "./portfolio-provider";

/** Your orders and balances, below the terminal. */
export function PortfolioPanels() {
  const t = useTranslations("Portfolio");
  const { balances, orders } = usePortfolio();
  return (
    <div className="grid border-t md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:divide-x">
      <section aria-label={t("orders")} className="min-w-0 py-4">
        <h2 className="mb-2 px-5 text-sm font-medium">{t("orders")}</h2>
        <OrderList orders={orders} className="max-h-44" />
      </section>
      <section
        aria-label={t("balances")}
        className="min-w-0 py-4 max-md:border-t"
      >
        <h2 className="mb-2 px-5 text-sm font-medium">{t("balances")}</h2>
        <BalanceList balances={balances} />
      </section>
    </div>
  );
}
