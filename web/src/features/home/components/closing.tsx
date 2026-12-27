import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MarketBackdrop } from "@/features/market/components/market-backdrop";
import { Link } from "@/i18n/navigation";

export function Closing() {
  const t = useTranslations("Home");
  return (
    <section className="edge-light relative isolate my-24 overflow-hidden panel sm:my-32">
      <MarketBackdrop className="bg-background" />
      <div className="flex flex-col items-center gap-5 px-6 pt-20 pb-48 text-center sm:pt-24 sm:pb-60">
        <h2 className="text-4xl tracking-[-0.045em] sm:text-7xl">
          {t("closingTitle")}
        </h2>
        <p className="text-lg text-muted-foreground">{t("closingText")}</p>
        <Button asChild size="lg" className="mt-2">
          <Link href="/register">{t("register")}</Link>
        </Button>
      </div>
    </section>
  );
}
