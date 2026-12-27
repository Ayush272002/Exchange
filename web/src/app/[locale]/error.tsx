"use client";

import { useTranslations } from "next-intl";
import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("Errors");
  return (
    <MessagePage
      title={t("crashTitle")}
      text={t("crashText")}
      action={
        <Button size="lg" onClick={reset}>
          {t("retry")}
        </Button>
      }
    />
  );
}
