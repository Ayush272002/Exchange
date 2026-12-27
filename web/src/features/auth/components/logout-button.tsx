"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { logout } from "../api";

export function LogoutButton() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    setPending(true);
    setFailed(false);
    try {
      await logout();
      router.replace("/");
      router.refresh();
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="outline" pending={pending} onClick={handleLogout}>
        {t("logout")}
      </Button>
      {failed && (
        <p role="alert" className="text-destructive">
          {t("errorUnavailable")}
        </p>
      )}
    </div>
  );
}
