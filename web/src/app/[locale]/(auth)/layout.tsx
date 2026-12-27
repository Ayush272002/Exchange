import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { RedirectSignedIn } from "@/components/auth/redirect-signed-in";
import { MarketBackdrop } from "@/components/market/market-backdrop";
import { MarketGlance } from "@/components/market/market-glance";
import { MarketsProvider } from "@/components/market/markets-provider";

const facts = ["Money", "Rules", "Setup"] as const;

export default function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const t = useTranslations("Auth");
  return (
    <>
      <SiteHeader showSession={false} />
      <MarketsProvider>
        <div className="relative isolate flex flex-1 items-center overflow-x-clip">
          <MarketBackdrop />
          <main className="page-width grid items-center gap-x-20 py-10 lg:grid-cols-[minmax(0,1fr)_27rem]">
            <div className="flex flex-col gap-8 max-lg:hidden">
              <p className="text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
                {t("asideTitle")}
              </p>
              <MarketGlance>
                <dl className="grid grid-cols-3 divide-x border-t text-sm">
                  {facts.map((fact) => (
                    <div key={fact} className="p-5">
                      <dt className="font-medium">{t(`fact${fact}`)}</dt>
                      <dd className="mt-1 text-pretty text-muted-foreground">
                        {t(`fact${fact}Text`)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </MarketGlance>
            </div>
            <div className="edge-light relative mx-auto w-full max-w-md overflow-hidden panel p-6 sm:p-8">
              {children}
            </div>
          </main>
        </div>
      </MarketsProvider>
      <SiteFooter />
      <Suspense>
        <RedirectSignedIn />
      </Suspense>
    </>
  );
}
