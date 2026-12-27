import { useTranslations } from "next-intl";
import { MessagePage } from "@/components/layout/message-page";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("Errors");
  return (
    <>
      <SiteHeader />
      <MessagePage
        title={t("notFoundTitle")}
        text={t("notFoundText")}
        action={
          <Button asChild size="lg">
            <Link href="/">{t("backHome")}</Link>
          </Button>
        }
      />
    </>
  );
}
