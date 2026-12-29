import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PortfolioProvider } from "@/components/portfolio/portfolio-provider";
import { MarketTabs } from "@/components/market/market-tabs";
import { TradingTerminal } from "@/components/market/trading-terminal";
import { MarketsProvider } from "@/components/market/markets-provider";
import { redirectToLogin } from "@/lib/auth/redirect-to-login";
import { getPortfolio } from "@/lib/trading/portfolio";
import {
  marketFromSlug,
  marketSlugs,
  tradePath,
} from "@/lib/market/trade-path";

export function generateStaticParams() {
  return marketSlugs.map((market) => ({ market }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Trade");
  return { title: t("title") };
}

type TradePageProps = PageProps<"/[locale]/trade/[market]">;

export default function TradePage({ params }: TradePageProps) {
  const t = useTranslations("Trade");
  return (
    <>
      <SiteHeader />
      <main className="page-width flex flex-1 flex-col gap-4 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <h1 className="text-2xl">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("practice")}</p>
        </div>
        <Suspense
          fallback={
            <p role="status" className="text-muted-foreground">
              {t("loading")}
            </p>
          }
        >
          <Trading params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

/** Reads the address in here, so the rest of the page can show at once. */
async function Trading({ params }: Pick<TradePageProps, "params">) {
  const market = marketFromSlug((await params).market);
  if (!market) notFound();

  const portfolio = await getPortfolio();
  if (!portfolio) return redirectToLogin(tradePath(market.id));

  return (
    <PortfolioProvider initial={portfolio}>
      <MarketsProvider start={market.id}>
        <MarketTabs />
        <TradingTerminal />
      </MarketsProvider>
    </PortfolioProvider>
  );
}
