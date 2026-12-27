import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-client";
import { renderWithText } from "@/test/render";
import { login, register } from "@/lib/auth/api";
import { AuthForm } from "../auth-form";

const address = vi.hoisted(() => ({ load: vi.fn(), replace: vi.fn() }));
vi.mock("@/i18n/use-address", () => ({ useAddress: () => address }));
vi.mock("@/lib/auth/api", () => ({ login: vi.fn(), register: vi.fn() }));

const credentials = {
  email: "someone@example.com",
  password: "a long enough password",
};

async function fillAndSend(
  user: ReturnType<typeof renderWithText>,
  button: string,
  { email, password } = credentials,
) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: button }));
}

it("logs in and opens the trade page", async () => {
  const user = renderWithText(<AuthForm initialMode="login" />);
  await fillAndSend(user, "Log in");
  expect(login).toHaveBeenCalledExactlyOnceWith(credentials);
  expect(register).not.toHaveBeenCalled();
  expect(address.load).toHaveBeenCalledExactlyOnceWith("/trade/btc-usdt");
});

it("signs up, then logs in", async () => {
  const user = renderWithText(<AuthForm initialMode="register" />);
  await fillAndSend(user, "Create account");
  expect(register).toHaveBeenCalledExactlyOnceWith(credentials);
  expect(login).toHaveBeenCalledExactlyOnceWith(credentials);
  expect(register).toHaveBeenCalledBefore(vi.mocked(login));
});

it("shows what's wrong without calling the server", async () => {
  const user = renderWithText(<AuthForm initialMode="register" />);
  await fillAndSend(user, "Create account", { email: "nope", password: "abc" });
  expect(screen.getByText(/^Enter an email address/)).toBeTruthy();
  expect(screen.getByText("Use at least 12 characters.")).toBeTruthy();
  expect(register).not.toHaveBeenCalled();
});

it.each([
  [401, "That email and password don't match an account."],
  [400, /^The server didn't accept those details/],
  [500, /^We can't reach the server/],
])("explains a %i from the server", async (status, message) => {
  vi.mocked(login).mockRejectedValueOnce(new ApiError(status));
  const user = renderWithText(<AuthForm initialMode="login" />);
  await fillAndSend(user, "Log in");
  expect((await screen.findByRole("alert")).textContent).toMatch(message);
  expect(address.load).not.toHaveBeenCalled();
});

it("points at the email when it's already taken", async () => {
  vi.mocked(register).mockRejectedValueOnce(new ApiError(409));
  const user = renderWithText(<AuthForm initialMode="register" />);
  await fillAndSend(user, "Create account");
  expect(await screen.findByText(/already has an account/)).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  expect(login).not.toHaveBeenCalled();
});

it("switches to sign-up in place and keeps what was typed", async () => {
  const user = renderWithText(<AuthForm initialMode="login" />);
  await user.type(screen.getByLabelText("Email"), credentials.email);
  await user.click(screen.getByRole("link", { name: "Sign up" }));
  expect(screen.getByRole("heading").textContent).toBe("Create your account");
  expect(screen.getByLabelText("Email")).toHaveProperty(
    "value",
    credentials.email,
  );
  expect(address.replace).toHaveBeenCalledExactlyOnceWith("/register");
});
