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

  test("an order is saved, sets money aside, and survives a reload", async ({
    page,
  }) => {
    const balances = page.getByRole("region", { name: "Balances" });
    const orders = page.getByRole("region", { name: "Your orders" });
    await expect(balances).toContainText("100,000 USDT");

    await page.getByLabel("Price (USDT)").fill("60000");
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Order placed. 15,000.00 USDT is set aside for it.",
    );
    await expect(balances).toContainText("85,000 USDT");
    await expect(orders).toContainText("0.25 BTCat 60,000 USDTPending");

    await page.reload();
    await expect(balances).toContainText("Set aside: 15,000 USDT");
    await expect(orders.getByRole("listitem")).toHaveCount(1);

    await page.goto("/account");
    await expect(balances).toContainText("85,000 USDT");
    await expect(orders).toContainText("0.25 BTCat 60,000 USDTPending");
    await expect(orders.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });

  test("orders in another market keep the ones already there", async ({
    page,
  }) => {
    const orders = page.getByRole("region", { name: "Your orders" });
    await page.getByText("Sell", { exact: true }).first().click();
    await page.getByRole("button", { name: "Sell BTC" }).click();
    await expect(orders.getByRole("listitem")).toHaveCount(1);

    await page
      .getByRole("navigation", { name: "Markets" })
      .getByRole("button", { name: "ETH/BTC" })
      .click();
    await expect(page).toHaveURL("/trade/eth-btc");
    await page.getByLabel("Amount (ETH)").fill("0.0015");
    await page.getByRole("button", { name: "Buy ETH" }).click();
    await expect(
      page.getByText("Amounts move in steps of 0.001."),
    ).toBeVisible();
    await page.getByLabel("Amount (ETH)").fill("0.001");
    await page.getByRole("button", { name: "Buy ETH" }).click();
    await expect(orders.getByRole("listitem")).toHaveCount(2);
    await expect(orders.getByRole("listitem").first()).toContainText("ETH/BTC");
  });

  test("explains an order you can't afford", async ({ page }) => {
    await page.getByLabel("Amount (BTC)").fill("5");
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "You don't have enough USDT for this order.",
    );
    await expect(
      page.getByRole("region", { name: "Your orders" }),
    ).toContainText("Orders you place will show up here.");
  });

  test("a lost answer never places the order twice", async ({ page }) => {
    // The order reaches the backend, but its answer never reaches the page.
    await page.route(
      "**/api/v1/orders",
      async (route) => {
        await route.fetch();
        await route.abort();
      },
      { times: 1 },
    );
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page.getByRole("status")).toContainText(
      "won't be placed twice",
    );
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page.getByRole("status")).toContainText("Order placed");
    await expect(
      page.getByRole("region", { name: "Your orders" }).getByRole("listitem"),
    ).toHaveCount(1);
  });

  test("asks for a login when the session has ended", async ({
    page,
    context,
  }) => {
    await context.clearCookies({ name: "JSESSIONID" });
    await page.getByRole("button", { name: "Buy BTC" }).click();
    await expect(page).toHaveURL(/\/login\?next=.*trade.*btc-usdt/);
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
