import { expect, test } from "@playwright/test";
import { newEmail, PASSWORD, register, submit } from "./account";

test("register, log out and log in again", async ({ page }) => {
  const email = newEmail();
  await register(page, email);

  // Someone already logged in has no use for the login page.
  await page.goto("/login");
  await expect(page).toHaveURL("/trade/btc-usdt");

  await page.goto("/");
  await page.getByRole("link", { name: "Account", exact: true }).click();
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(email)).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/account");
  await expect(page).toHaveURL("/login?next=%2Faccount");

  await submit(page, email, PASSWORD);
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(email)).toBeVisible();
});

test("explains a wrong password", async ({ page }) => {
  await page.goto("/login");
  await submit(page, newEmail(), "not the password");
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "don't match an account",
  );
});

test("explains that an email is taken", async ({ page, context }) => {
  const email = newEmail();
  await register(page, email);
  await context.clearCookies();
  await page.goto("/register");
  await submit(page, email, PASSWORD);
  await expect(page.getByText("already has an account")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
});

test("checks the form before sending it", async ({ page }) => {
  await page.goto("/register");
  const posts: string[] = [];
  page.on("request", (r) => r.method() === "POST" && posts.push(r.url()));
  await submit(page, "nope", "short");
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    /Enter an email address/,
  );
  await expect(
    page.getByLabel("Password", { exact: true }),
  ).toHaveAccessibleDescription(/at least 12/);
  expect(posts).toEqual([]);
});

test("switches between login and sign-up in place", async ({ page }) => {
  await page.goto("/login?next=/account");
  await page.getByLabel("Email").fill("someone@example.com");
  await page.locator("form button[type=submit]").click();
  await expect(page.getByText("Enter your password.")).toBeVisible();

  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/register?next=/account");
  await expect(page).toHaveTitle(/^Create your account/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Create your account",
  );
  await expect(page.getByLabel("Email")).toHaveValue("someone@example.com");
  await expect(page.getByText("Enter your password.")).toBeHidden();

  // The rules change with it.
  await submit(page, "someone@example.com", "short");
  await expect(page.getByText("Use at least 12 characters.")).toBeVisible();
});

test("the eye shows and hides the password", async ({ page }) => {
  await page.goto("/login");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill(PASSWORD);
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(password).toHaveAttribute("type", "password");
});
