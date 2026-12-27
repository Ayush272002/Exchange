import { expect, test } from "@playwright/test";
import { newEmail, PASSWORD, register, submit } from "./account";

test("trading asks for a login, then opens the market you chose", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "View ETH/BTC" }).click();
  await page.getByRole("link", { name: "Start trading ETH" }).click();
  await expect(page).toHaveURL("/login?next=%2Ftrade%2Feth-btc");

  await page.getByRole("link", { name: "Sign up" }).click();
  await submit(page, newEmail(), PASSWORD);
  await expect(page).toHaveURL("/trade/eth-btc");
  await expect(page.getByRole("button", { name: "Buy ETH" })).toBeVisible();
});

test("there is no page for an unknown market", async ({ page }) => {
  await page.goto("/trade/doge-usdt");
  await expect(page.getByText("nothing at this address")).toBeVisible();
});

test.describe("on the trade page", () => {
  test.beforeEach(({ page }) => register(page));

  test("a market order fills at once", async ({ page }) => {
    await page.getByText("Market", { exact: true }).click();
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Bought 0.2500 BTC at",
    );
    await expect(
      page
        .getByRole("region", { name: "Your trades" })
        .getByText("Buy")
        .first(),
    ).toBeVisible();
  });

  test("a limit order waits, survives a look elsewhere, and can be cancelled", async ({
    page,
  }) => {
    await page.getByText("Sell", { exact: true }).first().click();
    await page.getByLabel("Price (USDT)").fill("90000");
    await page.getByRole("button", { name: "Sell BTC" }).click();
    await expect(page.getByRole("status")).toContainText("waiting in the book");

    const tabs = page.getByRole("navigation", { name: "Markets" });
    await tabs.getByRole("button", { name: "ETH/USDT" }).click();
    await expect(page).toHaveURL("/trade/eth-usdt");
    await expect(page.getByRole("button", { name: "Buy ETH" })).toBeVisible();
    await tabs.getByRole("button", { name: "BTC/USDT" }).click();

    const orders = page.getByRole("region", { name: "Open orders" });
    await expect(orders).toContainText("90,000");
    await orders.getByRole("button", { name: /^Cancel order/ }).click();
    await expect(orders).not.toContainText("90,000");
  });

  test("opens at the top when coming from further down the home page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Start trading BTC" }).click();
    await expect(page).toHaveURL("/trade/btc-usdt");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });

  test("prices can be picked from the book", async ({ page }) => {
    await page
      .getByRole("region", { name: "Order book" })
      .getByRole("button")
      .first()
      .click();
    await expect(page.getByLabel("Price (USDT)")).toHaveValue(/^6\d{4}$/);
  });
});
