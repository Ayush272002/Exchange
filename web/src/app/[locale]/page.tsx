import { useTranslations } from "next-intl";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Closing } from "@/features/home/components/closing";
import { Hero } from "@/features/home/components/hero";
import { HowItWorks } from "@/features/home/components/how-it-works";
import { Section } from "@/features/home/components/section";
import { MarketTable } from "@/features/market/components/market-table";
import { TradingTerminal } from "@/features/market/components/trading-terminal";
import { MarketsProvider } from "@/features/market/markets-provider";

export default function HomePage() {
  const t = useTranslations("Home");
  return (
    <>
      <SiteHeader />
      <main className="isolate overflow-x-clip">
        <div className="page-width">
          <MarketsProvider>
            <Hero />

            <TradingTerminal />
            <Section
              id="markets"
              title={t("marketsTitle")}
              text={t("marketsText")}
            >
              <MarketTable />
            </Section>

            <Section id="how" title={t("howTitle")} text={t("howText")}>
              <HowItWorks />
            </Section>
            <Closing />
          </MarketsProvider>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
