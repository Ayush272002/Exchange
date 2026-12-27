import { screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { expect, it } from "vitest";
import { renderWithText } from "@/test/render";
import { PasswordField } from "../password-field";

function Example() {
  const { control } = useForm({ defaultValues: { password: "" } });
  return <PasswordField control={control} name="password" />;
}

it("hides the password until the eye is pressed", async () => {
  const user = renderWithText(<Example />);
  const field = screen.getByLabelText("Password");
  await user.type(field, "my secret");
  expect(field).toHaveProperty("type", "password");

  await user.click(screen.getByRole("button", { name: "Show password" }));
  expect(field).toHaveProperty("type", "text");
  expect(field).toHaveProperty("value", "my secret");

  await user.click(screen.getByRole("button", { name: "Hide password" }));
  expect(field).toHaveProperty("type", "password");
});
