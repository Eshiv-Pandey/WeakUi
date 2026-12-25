import { expect, test } from "@playwright/test";
import { components } from "../../src/lib/components";

test("catalogue leads with artwork, shows actual styles and keeps primitive previews quiet", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("weakui-palette", "light"));
  const errors: string[] = [];
  const speculative: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (request.headers()["next-router-prefetch"] === "1") speculative.push(new URL(request.url()).pathname);
  });
  await page.goto("/components");
  const tiles = page.locator(".component-tile");
  await expect(tiles).toHaveCount(components.length);
  expect(await tiles.evaluateAll(nodes => nodes.slice(0, 4).map(node => node.getAttribute("data-component")))).toEqual(["flowing-water", "grain-gradient", "flowing-grass", "photo-garland"]);
  await page.waitForTimeout(350);
  expect(speculative.filter(path => path.startsWith("/components/"))).toEqual([]);
  const category = page.getByRole("combobox", { name: "Category" });
  await category.selectOption("Coming soon");
  await expect(tiles).toHaveCount(2);
  const upcoming = page.locator(".tile-open-wheel-car");
  const motion = upcoming.locator(".demo-preview");
  await expect(motion).toHaveAttribute("data-motion-control", "paused");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await upcoming.getByRole("link").focus();
  await expect(motion).toHaveAttribute("data-motion-control", "running");
  const car = motion.locator(":scope > .thumbnail-inner .open-wheel-car");
  await expect(car).toHaveAttribute("data-motion", "running");
  await expect.poll(() => car.evaluate(node => parseFloat((node as SVGElement).style.getPropertyValue("--vehicle-travel")))).toBeGreaterThan(0);
  await page.getByRole("searchbox", { name: "Search all components", exact: true }).focus();
  await expect(motion).toHaveAttribute("data-motion-control", "paused");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await upcoming.getByRole("link").focus();
  await expect(motion).toHaveAttribute("data-motion-control", "paused");
  await category.selectOption("All");
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  await expect(page).toHaveURL(/style=terminal/);
  await expect(page.locator(".component-grid")).toHaveAttribute("data-appearance", "terminal");
  await expect(tiles).toHaveCount(components.length);
  await page.getByRole("button", { name: "UI foundations", exact: true }).click();
  const button = page.locator(".tile-button");
  await button.scrollIntoViewIfNeeded();
  await expect(button.locator(".demo-preview")).toHaveAttribute("data-static", "true");
  await expect(button.locator(".thumbnail-inner .pixel-button").first()).toBeVisible();
  await expect(button.locator(".preview-cursor")).toHaveCount(0);
  await expect(button.locator(".demo-preview")).toHaveAttribute("data-motion", "paused");
  await button.click();
  await expect(page).toHaveURL(/\/components\/button\?style=terminal/);
  const demo = page.getByTestId("live-demo");
  await demo.getByRole("button", { name: "Save a little joy", exact: true }).click();
  await expect(demo.getByRole("button", { name: "Saved!", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

test("on-demand demo families render after real route navigation", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chromium", "One serial route-family pass covers the shared dispatcher.");
  const errors: string[] = [];
  const failures: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  await page.addInitScript(() => localStorage.setItem("weakui-palette", "light"));
  const families = ["avatar-editor", "mascot-avatar", "gamer-boy", "form", "navigation-menu", "markdown", "sticker-pack", "morphing-icons", "emberling", "human-avatar", "cipher-text", "wall-switch", "endless-film", "portfolio-banner", "season-tree", "audio-orb", "agent-map", "glyph-orb", "masked-heading", "paper-cut", "floating-dock"];
  for (const slug of families) {
    const response = await page.goto(`/components/${slug}`);
    expect(response?.status(), slug).toBe(200);
    const content = page.locator(".detail-demo-content");
    await expect.poll(() => content.evaluate(node => node.children.length > 0 && !node.querySelector("[data-preview-pending]")), { message: `${slug} renders its selected family` }).toBe(true);
    expect(errors, slug).toEqual([]);
  }
  expect(failures).toEqual([]);
});
