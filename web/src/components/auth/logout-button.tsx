"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAddress } from "@/i18n/use-address";
import { logout } from "@/lib/auth/api";

export function LogoutButton() {
  const t = useTranslations("Auth");
  const address = useAddress();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    setPending(true);
    setFailed(false);
    try {
      await logout();
      address.load("/");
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
