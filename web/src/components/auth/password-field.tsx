"use client";

import { Eye, EyeOff } from "lucide-react";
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
  const Icon = visible ? EyeOff : Eye;

  return (
    <FormField
      {...props}
      label={t("password")}
      type={visible ? "text" : "password"}
      action={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          className="grid h-full w-11 cursor-pointer place-items-center text-muted-foreground hover:text-foreground"
        >
          <Icon aria-hidden className="size-4.5" />
        </button>
      }
    />
  );
}
