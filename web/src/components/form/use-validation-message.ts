import { type Messages, useTranslations } from "next-intl";

export type ValidationKey = keyof Messages["Validation"];

/** Schemas use translation keys as error messages. This turns one into text. */
export function useValidationMessage(
  key: string | undefined,
  values?: Record<string, string | number>,
): string | undefined {
  const t = useTranslations("Validation");
  return key && t(key as ValidationKey, values as never);
}
