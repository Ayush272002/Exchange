"use client";

import { useTranslations } from "next-intl";
import { type ComponentProps, useState } from "react";
import type { FieldValues } from "react-hook-form";
import { FormField } from "@/components/form/form-field";

type PasswordFieldProps<T extends FieldValues> = Omit<
  ComponentProps<typeof FormField<T>>,
  "label" | "type" | "action"
>;

export function PasswordField<T extends FieldValues>(
  props: PasswordFieldProps<T>,
) {
  const t = useTranslations("Auth");
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      {...props}
      label={t("password")}
      type={visible ? "text" : "password"}
      action={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={t(visible ? "hidePasswordLabel" : "showPasswordLabel")}
          className="h-full cursor-pointer px-3 text-sm text-muted-foreground hover:text-foreground"
        >
          {t(visible ? "hidePassword" : "showPassword")}
        </button>
      }
    />
  );
}
