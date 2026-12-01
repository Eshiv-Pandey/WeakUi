import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`scenic engraving and navigation work without JavaScript at ${viewport.width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce", viewport });
    try {
      const page = await context.newPage();
      const plate = page.waitForResponse(response => response.url().endsWith("/art/footer/blue-hour-landscape.webp"));
      await page.goto(new URL("/scenic", baseURL!).href);
      expect((await plate).ok()).toBe(true);
      await expect(page.getByRole("heading", { name: "WeakUi", level: 1 })).toBeVisible();
      await expect(page.locator(".scenic-engraving")).toHaveCSS("background-image", /blue-hour-landscape/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole("link", { name: "Components", exact: true }).click();
      await expect(page).toHaveURL(/\/components$/);
    } finally {
      await context.close();
    }
  });
}

test("retired scenic artwork is absent from the public directory", async ({ request }) => {
  for (const suffix of ["scene", "flight-scene", "birds", "birds-motion-mask", "clouds-mask", "trees-mask", "still-mask", "empty-mask", "orange"]) {
    const response = await request.get(`/landing/sunset-${suffix}.png`);
    expect(response.status()).toBe(404);
  }
});
