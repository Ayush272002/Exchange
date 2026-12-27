import { useTranslations } from "next-intl";
import { SessionLinks } from "@/components/auth/session-links";
import { DEFAULT_TRADE_PATH } from "@/lib/market/trade-path";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";

const links = [
  { key: "trade", href: DEFAULT_TRADE_PATH },
  { key: "markets", href: "/#markets" },
  { key: "how", href: "/#how" },
] as const;

type SiteHeaderProps = {
  /** Off on the login pages, which are already about that. */
  showSession?: boolean;
};

export function SiteHeader({ showSession = true }: SiteHeaderProps) {
  const t = useTranslations("Navigation");
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-lg">
      <div className="page-width flex h-16 items-center gap-10">
        <Logo />
        <nav
          aria-label={t("label")}
          className="flex gap-7 text-sm text-muted-foreground max-md:hidden"
        >
          {links.map(({ key, href }) => (
            <Link
              key={key}
              href={href}
              className="transition-colors hover:text-foreground"
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {showSession && <SessionLinks />}
        </div>
      </div>
    </header>
  );
}
