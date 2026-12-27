import { useTranslations } from "next-intl";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Closing } from "@/components/home/closing";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Section } from "@/components/home/section";
import { MarketGrid } from "@/components/market/market-grid";
import { MarketPreview } from "@/components/market/market-preview";
import { MarketTable } from "@/components/market/market-table";
import { MarketsProvider } from "@/components/market/markets-provider";

export default function HomePage() {
  const t = useTranslations("Home");
  return (
    <>
      <SiteHeader />
      <MarketsProvider>
        <MarketGrid>
          <main className="page-width">
            <Hero />
            <MarketPreview />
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
          </main>
          <SiteFooter />
        </MarketGrid>
      </MarketsProvider>
    </>
  );
}
