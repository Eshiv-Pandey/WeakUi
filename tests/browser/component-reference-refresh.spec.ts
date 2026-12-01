import { expect, test } from "@playwright/test";
import { COMPONENT_RENAMES } from "../../src/lib/component-aliases";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("weakui-appearance", "polished");
    localStorage.setItem("weakui-palette", "light");
  });
});

test("saved component URLs and registry names resolve to the renamed components", async ({ request }) => {
  for (const { previous, slug, displayName } of COMPONENT_RENAMES) {
    const redirect = await request.get(`/components/${previous}?style=polished`, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(`/components/${slug}?style=polished`);
    const page = await request.get(`/components/${slug}`);
    expect(page.status()).toBe(200);
    expect(await page.text()).toContain(displayName);
    const registry = await request.get(`/r/${previous}.json`);
    expect(registry.status()).toBe(200);
    // DitherCta has content props beyond DitherFlow and keeps its installed API.
    expect((await registry.json()).name).toBe(`weakui-${previous === "dither-cta" ? previous : slug}`);
  }
});

test("command search finds a renamed component using its previous name", async ({ page }) => {
  await page.goto("/docs?style=polished");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog", { name: "Search docs", exact: true });
  await search.getByRole("combobox").fill("SpringDeck");
  await search.getByRole("option", { name: /^Elastic Cards\b/ }).click();
  await expect(page).toHaveURL(/\/components\/elastic-cards\?style=polished$/);
  await expect(page.locator(".workspace-inspector-heading h2")).toHaveText("Elastic Cards");
});

test("photo cards separate on hover and remain keyboard selectable", async ({ page }) => {
  await page.goto("/components/elastic-cards?style=polished");
  const deck = page.locator(".spring-deck"), center = deck.getByRole("button", { name: "Select Stay a while", exact: true });
  const neighbor = deck.getByRole("button", { name: "Select Off the clock", exact: true });
  const before = (await neighbor.boundingBox())!.x;
  await center.hover({ position: { x: 20, y: 80 } });
  await expect(center).toHaveAttribute("data-highlighted", "true");
  await expect.poll(async () => (await neighbor.boundingBox())!.x).toBeGreaterThan(before + 20);
  await center.focus();
  await center.press("ArrowRight");
  await expect(deck.getByRole("button", { name: "Select Blue, everywhere", exact: true })).toBeFocused();
  await expect(deck.getByRole("button", { name: "Select Blue, everywhere", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("the full screen layered menu restores focus and scrolling", async ({ page }) => {
  await page.goto("/components/layered-menu?style=polished");
  await page.getByRole("checkbox", { name: "Full screen menu", exact: true }).check();
  const trigger = page.locator(".cascade-menu").getByRole("button", { name: "Open menu", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Site navigation", exact: true });
  await expect(dialog).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await dialog.getByRole("button", { name: "Close menu", exact: true }).press("Shift+Tab");
  await expect(dialog.getByRole("link", { name: "GitHub", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("the wheel supports keyboard and pointer selection", async ({ page }) => {
  await page.goto("/components/wheel-select?style=polished");
  const list = page.getByRole("listbox", { name: "Where will you start?", exact: true });
  await list.focus();
  await list.press("Home");
  await expect(list.getByRole("option", { name: "Design", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Previous option", exact: true })).toBeDisabled();
  await list.press("End");
  await expect(list.getByRole("option", { name: "Research", exact: true })).toHaveAttribute("aria-selected", "true");
  await list.press("p");
  await expect(list.getByRole("option", { name: "Photography", exact: true })).toHaveAttribute("aria-selected", "true");
  await list.hover();
  await page.mouse.wheel(0, 80);
  await expect(list.getByRole("option", { name: "Writing", exact: true })).toHaveAttribute("aria-selected", "true");
});

test("the gallery opens on hover and keeps captions inside the selected panel", async ({ page }) => {
  await page.goto("/components/expanding-gallery?style=polished");
  const gallery = page.locator(".aperture-gallery"), last = gallery.getByRole("button", { name: "Show Off the clock", exact: true });
  await last.hover();
  await expect(last).toHaveAttribute("aria-expanded", "true");
  await expect(gallery.locator('.aperture-gallery-panel[data-selected="true"] .aperture-gallery-caption')).toContainText("Off the clock");
  await last.focus();
  await last.press("Home");
  await expect(gallery.getByRole("button", { name: "Show A little further", exact: true })).toBeFocused();
});

test("film frames stay large and individually selectable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/components/film-strip?style=polished");
  const frames = page.getByTestId("live-demo").locator(".film-frame");
  const first = frames.first();
  await expect(first).toBeVisible();
  await expect.poll(() => first.evaluate(element => element.clientWidth)).toBeGreaterThan(160);
  const last = frames.last();
  await last.focus();
  await last.press("Enter");
  await expect(last).toHaveAttribute("aria-pressed", "true");
  const size = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: innerWidth }));
  expect(size.page).toBeLessThanOrEqual(size.viewport);
});
