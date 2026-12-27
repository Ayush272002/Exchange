import { expect, test } from "@playwright/test";

for (const path of ["/", "/login", "/register", "/missing"]) {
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

test("the home page shows a live market but takes no orders", async ({
  page,
}) => {
  await page.goto("/");
  const price = page.getByTestId("rolling-value").first();
  await expect(price).not.toHaveText((await price.textContent())!);

  await page.getByRole("button", { name: "View ETH/BTC" }).click();
  const market = page.getByRole("region", { name: "Live market" });
  await expect(market).toBeInViewport();
  await expect(market).toContainText("ETH/BTC");
  await expect(market.getByRole("textbox")).toHaveCount(0);
});

test("the site is only in English", async ({ browser }) => {
  const context = await browser.newContext({ locale: "de-DE" });
  const page = await context.newPage();
  await page.goto("/login");
  await expect(page).toHaveURL("/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Deutsch" })).toHaveCount(0);
  await context.close();
});

test("the footer links to GitHub", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/Ayush272002",
  );
});
