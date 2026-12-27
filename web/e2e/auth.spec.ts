import { randomUUID } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";

const PASSWORD = "correct horse battery";
const newEmail = () => `user-${randomUUID()}@example.com`;

async function submit(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.locator("form button[type=submit]").click();
}

async function register(page: Page, email: string) {
  await page.goto("/register");
  await submit(page, email, PASSWORD);
  await expect(page).toHaveURL("/account");
}

test("register, log out and log in again", async ({ page }) => {
  const email = newEmail();
  await register(page, email);
  await expect(page.getByText(email)).toBeVisible();

  // Someone already logged in has no use for the login page.
  await page.goto("/login");
  await expect(page).toHaveURL("/account");

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/account");
  await expect(page).toHaveURL("/login");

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
