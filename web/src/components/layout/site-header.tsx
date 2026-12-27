import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";

const sections = ["trade", "markets", "how"] as const;

export function SiteHeader() {
  const t = useTranslations("Navigation");
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-lg">
      <div className="page-width flex h-16 items-center gap-10">
        <Logo />
        <nav
          aria-label={t("label")}
          className="flex gap-7 text-sm text-muted-foreground max-md:hidden"
        >
          {sections.map((section) => (
            <Link
              key={section}
              href={`/#${section}`}
              className="transition-colors hover:text-foreground"
            >
              {t(section)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/login" className="px-3 py-2 text-sm font-medium">
            {t("login")}
          </Link>
          <Button asChild>
            <Link href="/register">{t("register")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
