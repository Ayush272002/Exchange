import { z } from "zod";
import type { ValidationKey } from "@/components/form/use-validation-message";

const key = (value: ValidationKey) => value;

const email = z
  .email({ error: key("emailInvalid") })
  .max(254, key("emailInvalid"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, key("passwordRequired")),
});

/** The same rules as RegisterRequest in the backend. */
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(12, key("passwordTooShort"))
    .max(72, key("passwordTooLong"))
    .regex(/^[ -~]*$/, key("passwordCharacters")),
});

export const userSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  accountId: z.uuid(),
});

export type Credentials = z.infer<typeof loginSchema>;
export type User = z.infer<typeof userSchema>;
