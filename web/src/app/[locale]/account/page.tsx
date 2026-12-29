import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BalanceList } from "@/components/portfolio/balance-list";
import { OrderList } from "@/components/portfolio/order-list";
import { LogoutButton } from "@/components/auth/logout-button";
import { getUser } from "@/lib/auth/session";
import { redirectToLogin } from "@/lib/auth/redirect-to-login";
import { getPortfolio } from "@/lib/trading/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: t("title") };
}

export default function AccountPage() {
  const t = useTranslations("Account");
  return (
    <>
      <SiteHeader />
      <main className="page-width flex flex-1 flex-col gap-8 py-12">
        <h1 className="text-3xl sm:text-4xl">{t("title")}</h1>
        <Suspense fallback={<p role="status">{t("loading")}</p>}>
          <AccountDetails />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function AccountDetails() {
  const [user, portfolio, t, tPortfolio] = await Promise.all([
    getUser(),
    getPortfolio(),
    getTranslations("Account"),
    getTranslations("Portfolio"),
  ]);
  if (!user || !portfolio) return redirectToLogin("/account");

  const details = [
    { label: t("email"), value: user.email },
    { label: t("accountId"), value: user.accountId },
  ];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section
        aria-label={tPortfolio("orders")}
        className="panel py-5 max-lg:order-1"
      >
        <h2 className="mb-3 px-5 text-xl">{tPortfolio("orders")}</h2>
        <OrderList orders={portfolio.orders} className="max-h-128" />
      </section>
      <div className="flex flex-col gap-4">
        <section aria-label={tPortfolio("balances")} className="panel py-5">
          <h2 className="mb-3 px-5 text-xl">{tPortfolio("balances")}</h2>
          <BalanceList balances={portfolio.balances} />
        </section>
        <section aria-label={t("details")} className="panel p-5">
          <h2 className="text-xl">{t("details")}</h2>
          <dl className="mt-2 mb-5 divide-y text-sm">
            {details.map(({ label, value }) => (
              <div key={label} className="py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <LogoutButton />
        </section>
      </div>
    </div>
  );
}
