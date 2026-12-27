import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MarketBackdrop } from "@/features/market/components/market-backdrop";
import { Link } from "@/i18n/navigation";

export function Hero() {
  const t = useTranslations("Home");
  return (
    <section className="relative">
      <MarketBackdrop className="inset-x-[calc(50%-50vw)] -top-16 -bottom-40 [mask-image:linear-gradient(black_72%,transparent)]" />
      <div className="flex flex-col items-center gap-7 pt-16 pb-40 text-center sm:pt-20 sm:pb-44">
        <h1 className="max-w-5xl enter text-[clamp(2.6rem,6.6vw,6rem)] leading-[0.98] tracking-[-0.05em]">
          {t("title")}
        </h1>
        <p className="max-w-xl enter text-lg text-balance text-muted-foreground [animation-delay:120ms]">
          {t("intro")}
        </p>
        <div className="flex enter flex-wrap justify-center gap-3 [animation-delay:240ms]">
          <Button asChild size="lg">
            <Link href="/register">{t("register")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/#markets">{t("explore")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
