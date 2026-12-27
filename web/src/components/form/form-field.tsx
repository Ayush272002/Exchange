"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import {
  type Control,
  type FieldPath,
  type FieldValues,
  useController,
} from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useValidationMessage } from "./use-validation-message";

type FormFieldProps<T extends FieldValues> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- forms may transform their values
  control: Control<T, any, any>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  /** Values for placeholders in the translated error. */
  errorValues?: Record<string, string | number>;
  /** A control shown inside the input, at its end. */
  action?: ReactNode;
} & Omit<ComponentProps<typeof Input>, "name" | "defaultValue">;

/** A labelled input wired to react-hook-form, with accessible errors. */
export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  errorValues,
  action,
  ...inputProps
}: FormFieldProps<T>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const error = useValidationMessage(fieldState.error?.message, errorValues);
  const message = error ?? description;
  const messageId = `${id}-message`;

  return (
    <Field data-invalid={fieldState.invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <Input
          {...inputProps}
          {...field}
          id={id}
          aria-invalid={fieldState.invalid}
          aria-describedby={message ? messageId : undefined}
          className={action ? "pr-11" : undefined}
        />
        {action && <div className="absolute inset-y-0 right-0">{action}</div>}
      </div>
      {error ? (
        <FieldError id={messageId}>{error}</FieldError>
      ) : (
        description && (
          <FieldDescription id={messageId}>{description}</FieldDescription>
        )
      )}
    </Field>
  );
}
