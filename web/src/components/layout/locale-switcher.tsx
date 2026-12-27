"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const names = { en: "English", de: "Deutsch" };

export function LocaleSwitcher() {
  const t = useTranslations("Navigation");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="flex gap-4">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          lang={locale}
          aria-current={locale === current ? "true" : undefined}
          className="transition-colors hover:text-foreground aria-current:text-foreground"
        >
          {names[locale]}
        </Link>
      ))}
    </nav>
  );
}
