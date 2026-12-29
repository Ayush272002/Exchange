import { cn } from "cn";
import { useTranslations } from "next-intl";
import { type Market, markets } from "@/lib/market/markets";
import type { Order } from "@/lib/trading/schemas";
import { Decimal } from "./decimal";

type OrderListProps = { orders: Order[]; className?: string };

/** Your latest orders in every market, newest first. */
export function OrderList({ orders, className }: OrderListProps) {
  const t = useTranslations("Portfolio");
  if (orders.length === 0) {
    return (
      <p className="px-5 text-sm text-muted-foreground">{t("ordersEmpty")}</p>
    );
  }
  return (
    // Focusable, so the keyboard can scroll it.
    <ul
      tabIndex={0}
      aria-label={t("orders")}
      className={cn("overflow-y-auto", className)}
    >
      {orders.map((order) => (
        <OrderRow key={order.id} order={order} />
      ))}
    </ul>
  );
}

function OrderRow({ order }: { order: Order }) {
  const t = useTranslations("Portfolio");
  const market: Market = markets.find(({ id }) => id === order.instrument)!;
  const isWaiting = order.status === "PENDING" || order.status === "OPEN";

  return (
    <li className="grid grid-cols-[4.75rem_1fr_auto] items-center gap-3 px-5 py-2 text-sm">
      <span>
        <span
          className={cn(
            "font-medium",
            order.side === "buy" ? "text-up" : "text-down",
          )}
        >
          {t(order.side)}
        </span>
        <span className="block text-xs text-muted-foreground">
          {market.base}/{market.quote}
        </span>
      </span>
      <span>
        <Decimal value={order.quantity} asset={market.base} />
        <span className="block text-xs text-muted-foreground">
          {t("at")} <Decimal value={order.price} asset={market.quote} />
        </span>
      </span>
      <span className="flex items-center gap-4">
        <span className="text-muted-foreground">{t(order.status)}</span>
        {isWaiting && (
          // Waits for the backend to be able to cancel.
          <button
            type="button"
            disabled
            title={t("cancelSoon")}
            className="cursor-not-allowed opacity-50"
          >
            {t("cancel")}
          </button>
        )}
      </span>
    </li>
  );
}
