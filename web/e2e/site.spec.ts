import { expect, test } from "@playwright/test";

for (const path of ["/", "/de", "/login", "/de/register", "/missing"]) {
  test(`${path} fits the screen and logs no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("404")) {
        errors.push(message.text());
      }
    });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("a market order fills at once", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Market", { exact: true }).click();
  await page.getByRole("button", { name: "Buy BTC" }).click();
  await expect(page.getByRole("status")).toContainText("Bought 0.2500 BTC at");
  await expect(
    page.getByRole("region", { name: "Your trades" }).getByText("Buy").first(),
  ).toBeVisible();
});

test("a limit order waits, and can be cancelled", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Sell", { exact: true }).first().click();
  await page.getByLabel("Price (USDT)").fill("90000");
  await page.getByRole("button", { name: "Sell BTC" }).click();
  await expect(page.getByRole("status")).toContainText("waiting in the book");

  const orders = page.getByRole("region", { name: "Open orders" });
  await expect(orders).toContainText("90,000");
  await orders.getByRole("button", { name: /^Cancel order/ }).click();
  await expect(orders).not.toContainText("90,000");
});

test("choosing a market opens it in the terminal", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Trade ETH/BTC" }).click();
  await expect(page.getByRole("button", { name: "Buy ETH" })).toBeInViewport();
  await expect(page.getByLabel("Price (BTC)")).toHaveValue(/^0\.0\d{4}$/);
});

test("the market moves and prices can be picked from the book", async ({
  page,
}) => {
  await page.goto("/");
  const price = page.getByTestId("rolling-value").first();
  await expect(price).not.toHaveText((await price.textContent())!);
  await page
    .getByRole("region", { name: "Order book" })
    .getByRole("button")
    .first()
    .click();
  await expect(page.getByLabel("Price (USDT)")).toHaveValue(/^6\d{4}$/);
});

test("switching language keeps the page", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL("/de/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Anmelden");
});
