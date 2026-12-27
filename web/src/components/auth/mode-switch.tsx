"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { Link } from "@/i18n/navigation";

export type AuthMode = "login" | "register";

type ModeSwitchProps = { mode: AuthMode; onChange: (mode: AuthMode) => void };

/** Real links, so they also work before JavaScript loads or in a new tab. */
export function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  const t = useTranslations("Navigation");

  function choose(event: MouseEvent, next: AuthMode) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onChange(next);
  }

  return (
    <nav
      aria-label={t("accountAccess")}
      className="relative grid grid-cols-2 rounded-xl bg-raised p-1"
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-input shadow-sm transition-transform duration-300 ease-out",
          mode === "register" && "translate-x-full",
        )}
      />
      {(["login", "register"] as const).map((option) => (
        <Link
          key={option}
          href={`/${option}`}
          aria-current={option === mode ? "page" : undefined}
          onClick={(event) => choose(event, option)}
          className="relative flex h-10 items-center justify-center rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          {t(option)}
        </Link>
      ))}
    </nav>
  );
}
