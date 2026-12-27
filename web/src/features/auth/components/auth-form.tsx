"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api-client";
import { login, register } from "../api";
import { type Credentials, loginSchema, registerSchema } from "../schemas";
import { PasswordField } from "./password-field";

const modes = {
  login: {
    schema: loginSchema,
    submit: login,
    autoComplete: "current-password",
    switchHref: "/register",
  },
  register: {
    schema: registerSchema,
    submit: async (credentials: Credentials) => {
      await register(credentials);
      await login(credentials);
    },
    autoComplete: "new-password",
    switchHref: "/login",
  },
} as const;

type FormError = "errorCredentials" | "errorRejected" | "errorUnavailable";

export function AuthForm({ mode }: { mode: keyof typeof modes }) {
  const t = useTranslations("Auth");
  const nav = useTranslations("Navigation");
  const router = useRouter();
  const [formError, setFormError] = useState<FormError>();
  const { schema, submit, autoComplete, switchHref } = modes[mode];

  const { control, handleSubmit, setError, formState } = useForm<Credentials>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (credentials) => {
    setFormError(undefined);
    try {
      await submit(credentials);
      router.replace("/account");
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 409) {
        setError("email", { message: "emailTaken" }, { shouldFocus: true });
      } else {
        setFormError(toFormError(status));
      }
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl">{t(`${mode}Title`)}</h1>
      {/* POST keeps the password out of the URL if the form is sent before JavaScript loads. */}
      <form
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="flex flex-col gap-5"
      >
        <FormField
          control={control}
          name="email"
          label={t("email")}
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
        />
        <PasswordField
          control={control}
          name="password"
          autoComplete={autoComplete}
          description={mode === "register" ? t("passwordHint") : undefined}
        />
        {formError && (
          <p role="alert" className="text-sm text-destructive">
            {t(formError)}
          </p>
        )}
        <Button type="submit" size="lg" pending={formState.isSubmitting}>
          {t(`${mode}Submit`)}
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">
        {t(`${mode}Switch`)}{" "}
        <Link
          href={switchHref}
          className="text-foreground underline underline-offset-4"
        >
          {nav(mode === "login" ? "register" : "login")}
        </Link>
      </p>
    </div>
  );
}

function toFormError(status?: number): FormError {
  if (status === 401) return "errorCredentials";
  if (status === 400) return "errorRejected";
  return "errorUnavailable";
}
