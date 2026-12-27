import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { LocaleSwitcher } from "./locale-switcher";

const SOURCE_URL = "https://github.com/Ayush272002/Exchange";

export function SiteFooter() {
  const t = useTranslations("Navigation");
  return (
    <footer className="mt-auto border-t text-sm text-muted-foreground">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-7">
        <p className="max-w-xl text-pretty">{t("disclaimer")}</p>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <a
            href={SOURCE_URL}
            className="transition-colors hover:text-foreground"
          >
            {t("source")}
          </a>
          <Suspense>
            <LocaleSwitcher />
          </Suspense>
        </div>
      </div>
    </footer>
  );
}
