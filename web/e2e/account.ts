import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export const PASSWORD = "correct horse battery";
export const newEmail = () => `user-${randomUUID()}@example.com`;

export async function submit(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.locator("form button[type=submit]").click();
}

/** Signs up, which ends on the trade page. */
export async function register(page: Page, email = newEmail()) {
  await page.goto("/register");
  await submit(page, email, PASSWORD);
  await expect(page).toHaveURL("/trade/btc-usdt");
}
