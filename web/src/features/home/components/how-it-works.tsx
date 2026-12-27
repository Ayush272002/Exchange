import { cn } from "cn";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { SpotlightPanel } from "@/components/effects/spotlight-panel";

/** The three promises an exchange makes, each with a small worked example. */
export function HowItWorks() {
  const t = useTranslations("Home");
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <PromiseCard title={t("reserveTitle")} text={t("reserveText")}>
          <ReservedBalance />
        </PromiseCard>
        <PromiseCard title={t("matchTitle")} text={t("matchText")}>
          <Queue />
        </PromiseCard>
        <PromiseCard
          title={t("ledgerTitle")}
          text={t("ledgerText")}
          className="lg:col-span-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12"
        >
          <Ledger />
        </PromiseCard>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{t("exampleNote")}</p>
    </>
  );
}

type PromiseCardProps = {
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
};

function PromiseCard({ title, text, className, children }: PromiseCardProps) {
  return (
    <SpotlightPanel
      className={cn(
        "flex flex-col justify-between gap-10 p-6 sm:p-8",
        className,
      )}
    >
      <div>
        <h3 className="text-xl sm:text-2xl">{title}</h3>
        <p className="mt-2.5 max-w-lg text-pretty text-muted-foreground">
          {text}
        </p>
      </div>
      {children}
    </SpotlightPanel>
  );
}

function useDollars() {
  const format = useFormatter();
  return (value: number, signed = false) =>
    format.number(value, {
      minimumFractionDigits: 2,
      signDisplay: signed ? "exceptZero" : "auto",
    });
}

function ReservedBalance() {
  const t = useTranslations("Home");
  const dollars = useDollars();
  const parts = [
    { label: t("available"), value: 6_790, colour: "bg-foreground" },
    {
      label: t("reserved"),
      value: 3_210,
      colour: "bg-linear-to-r from-up to-up-glow",
    },
  ];
  return (
    <div>
      <div aria-hidden className="flex h-14 gap-1.5">
        {parts.map(({ label, value, colour }) => (
          <div
            key={label}
            className={cn("rounded-lg", colour)}
            style={{ flexGrow: value }}
          />
        ))}
      </div>
      <dl className="mt-4 flex justify-between gap-6">
        {parts.map(({ label, value, colour }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <span aria-hidden className={cn("size-2 rounded-full", colour)} />
              {label}
            </dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {dollars(value)}{" "}
              <span className="text-muted-foreground">USDT</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Queue() {
  const t = useTranslations("Home");
  const format = useFormatter();
  const orders = [
    { price: 64_199, amount: 0.12, state: "queueFilled" },
    { price: 64_199, amount: 0.4, state: "queueNext" },
    { price: 64_199, amount: 0.25, state: "queueWaiting", own: true },
    { price: 64_198, amount: 0.9, state: "queueWaiting" },
  ] as const;
  return (
    <ol className="flex flex-col gap-1.5">
      {orders.map((order, index) => (
        <li
          key={index}
          className={cn(
            "grid grid-cols-[1fr_1fr_1.2fr] items-center rounded-lg bg-raised px-4 py-2.5 text-sm tabular-nums",
            order.state === "queueFilled" &&
              "bg-linear-to-r from-up to-up-glow text-on-trade",
            "own" in order && "outline outline-foreground",
          )}
        >
          <span className="font-medium">{format.number(order.price)}</span>
          <span>
            {format.number(order.amount, { minimumFractionDigits: 2 })}
          </span>
          <span className="text-right">
            {t("own" in order ? "queueYou" : order.state)}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Ledger() {
  const t = useTranslations("Home");
  const dollars = useDollars();
  const entries = [
    { reason: "ledgerDeposit", available: 10_000, reserved: 0 },
    { reason: "ledgerReserve", available: -3_210, reserved: 3_210 },
    { reason: "ledgerRelease", available: 3_210, reserved: -3_210 },
  ] as const;
  return (
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="border-b text-right text-muted-foreground">
          <td />
          {(["available", "reserved"] as const).map((column) => (
            <th key={column} scope="col" className="pb-2.5 font-normal">
              {t(column)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y">
        {entries.map(({ reason, ...amounts }) => (
          <tr key={reason}>
            <th scope="row" className="py-3 pr-3 text-left font-medium">
              {t(reason)}
            </th>
            {[amounts.available, amounts.reserved].map((amount, index) => (
              <td
                key={index}
                className={cn(
                  "py-3 pl-2 text-right",
                  amount > 0 && "text-up",
                  amount < 0 && "text-down",
                  amount === 0 && "text-muted-foreground",
                )}
              >
                {dollars(amount, true)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
