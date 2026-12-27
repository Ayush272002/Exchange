"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { useAddress } from "@/i18n/use-address";
import { ApiError } from "@/lib/api-client";
import { afterLogin } from "@/lib/auth/after-login";
import { login, register } from "@/lib/auth/api";
import {
  type Credentials,
  loginSchema,
  registerSchema,
} from "@/lib/auth/schemas";
import { type AuthMode, ModeSwitch } from "./mode-switch";
import { PasswordField } from "./password-field";

const modes = {
  login: {
    schema: loginSchema,
    submit: login,
    autoComplete: "current-password",
  },
  register: {
    schema: registerSchema,
    submit: async (credentials: Credentials) => {
      await register(credentials);
      await login(credentials);
    },
    autoComplete: "new-password",
  },
} satisfies Record<AuthMode, unknown>;

type FormError = "errorCredentials" | "errorRejected" | "errorUnavailable";

/** Logs people in or signs them up, switching in place. */
export function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const t = useTranslations("Auth");
  const address = useAddress();
  const [mode, setMode] = useState(initialMode);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<FormError>();
  const { schema, submit, autoComplete } = modes[mode];

  const { control, handleSubmit, setError, clearErrors, formState } =
    useForm<Credentials>({
      resolver: zodResolver(schema),
      defaultValues: { email: "", password: "" },
    });

  const onSubmit = handleSubmit(async (credentials) => {
    setFormError(undefined);
    try {
      await submit(credentials);
      setDone(true);
      address.load(afterLogin(window.location.search));
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      if (status === 409) {
        setError("email", { message: "emailTaken" }, { shouldFocus: true });
      } else {
        setFormError(toFormError(status));
      }
    }
  });

  /** Keeps what's been typed, and where to go afterwards. */
  function switchTo(next: AuthMode) {
    if (next === mode) return;
    setMode(next);
    clearErrors();
    setFormError(undefined);
    address.replace(`/${next}${window.location.search}`);
    document.title = document.title.replace(
      t(`${mode}Title`),
      t(`${next}Title`),
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <ModeSwitch mode={mode} onChange={switchTo} />
      <div key={mode} className="enter [animation-duration:0.4s]">
        <h1 className="text-3xl">{t(`${mode}Title`)}</h1>
        <p className="mt-2 text-muted-foreground">{t(`${mode}Intro`)}</p>
      </div>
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
        {/* Room for the hint, so nothing jumps when switching. */}
        <div className="min-h-26">
          <PasswordField
            control={control}
            name="password"
            autoComplete={autoComplete}
            description={mode === "register" ? t("passwordHint") : undefined}
          />
        </div>
        {formError && (
          <p role="alert" className="text-sm text-destructive">
            {t(formError)}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          pending={formState.isSubmitting || done}
        >
          {t(`${mode}Submit`)}
        </Button>
      </form>
    </div>
  );
}

function toFormError(status?: number): FormError {
  if (status === 401) return "errorCredentials";
  if (status === 400) return "errorRejected";
  return "errorUnavailable";
}
