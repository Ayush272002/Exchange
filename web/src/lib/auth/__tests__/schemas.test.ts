import { describe, expect, it } from "vitest";
import { registerSchema } from "../schemas";

const error = (email: string, password: string) =>
  registerSchema.safeParse({ email, password }).error?.issues[0]?.message;

describe("registerSchema", () => {
  const email = "name@example.com";

  it.each([12, 72])("accepts a password of %i characters", (length) => {
    expect(error(email, "x".repeat(length))).toBeUndefined();
  });

  it.each([
    ["x".repeat(11), "passwordTooShort"],
    ["x".repeat(73), "passwordTooLong"],
    ["pässword-pässword", "passwordCharacters"],
  ])("rejects %s", (password, message) => {
    expect(error(email, password)).toBe(message);
  });

  it("rejects a bad email", () => {
    expect(error("name@", "x".repeat(12))).toBe("emailInvalid");
  });
});
