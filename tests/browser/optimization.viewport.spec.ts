import { expect, test, type Page } from "@playwright/test";

async function capture(page: Page, name: string, width: number) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `output/playwright/${name}-${width}.png` });
}

for (const width of [1366, 390]) test(`catalogue, stickers, map and style switching at ${width}px`, async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width, height: width > 800 ? 900 : 844 });
  await page.addInitScript(() => { if (!localStorage.getItem("weakui-palette")) localStorage.setItem("weakui-palette", "light"); });
  await page.goto("/components?style=polished");
  await page.getByRole("combobox", { name: "Category" }).selectOption("Coming soon");
  await expect(page.locator(".component-tile")).toHaveCount(2);
  const first = page.locator('.component-tile[data-component="open-wheel-car"]');
  const artwork = first.locator(".demo-preview > .thumbnail-inner svg").first();
  await expect(artwork).toBeVisible();
  await first.hover();
  await page.mouse.move(5, 5);
  await expect(artwork).toBeVisible();
  await expect(first.locator(".demo-preview")).toHaveAttribute("data-cursor", "false");
  await page.getByRole("combobox", { name: "Category" }).selectOption("All");
  await capture(page, "catalogue", width);
  await page.getByRole("searchbox", { name: "Search all components" }).fill("Superbike");
  await expect(page.locator(".component-tile")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Superbike", exact: true })).toBeVisible();

  await page.goto("/stickers");
  const stickerSearch = page.getByRole("searchbox", { name: "Search stickers" });
  await expect(stickerSearch).toBeVisible();
  await expect(page.locator('.sticker-workspace-bar a[href="/api/stickers"]')).toBeVisible();
  await capture(page, "stickers", width);
  await stickerSearch.fill("coffee");
  await expect(page.locator(".sticker-card")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Playground", exact: false }).click();
  await expect(page.locator(".sticker-playground")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/components/agent-map?style=polished");
  const map = page.locator(".agent-map-viewport").first();
  await expect(map).toBeVisible();
  await expect(page.locator(".agent-map-stops li")).toHaveCount(3);
  const pin = map.locator(".agent-map-marker").first();
  const before = await pin.evaluate(node => (node as HTMLElement).style.left);
  const box = (await map.boundingBox())!;
  await page.evaluate(() => getSelection()?.removeAllRanges());
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .45);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .8 - 50, box.y + box.height * .45 + 30, { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => pin.evaluate(node => (node as HTMLElement).style.left)).not.toBe(before);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("");
  expect(await map.locator(".agent-map-pan-surface").evaluate(node => getComputedStyle(node).touchAction)).toBe("none");
  await capture(page, "agent-map", width);

  await page.goto("/components/streaming-message?style=polished");
  await expect(page.locator(".streaming-message").first()).toBeVisible();
  await capture(page, "streaming-message", width);

  await page.goto("/components/emberling?style=polished");
  await expect(page.getByText("Comes in 5 styles. Try another look.")).toBeVisible();
  const expression = page.getByRole("combobox", { name: "Expression", exact: true });
  await expression.selectOption("surprised");
  const style = page.getByRole("combobox", { name: "Component style", exact: true });
  for (const value of ["pixel", "neobrutalism", "retro-os", "terminal", "polished"]) {
    await style.selectOption(value);
    await expect(page.locator(".emberling").first()).toHaveAttribute("data-appearance", value);
    await expect(expression).toHaveValue("surprised");
    await expect(page.locator(".workspace-install-command code")).toContainText(`style=${value}`);
  }
  await capture(page, "emberling", width);

  await page.evaluate(() => localStorage.setItem("weakui-palette", "dark"));
  for (const slug of ["open-wheel-car", "superbike"]) {
    await page.goto(`/components/${slug}?style=polished`);
    const scene = page.locator(".livery-editor .motorsport-vehicle").first();
    await expect(scene).toBeVisible();
    await page.getByRole("button", { name: "Full throttle", exact: true }).click();
    await expect(page.getByRole("meter", { name: "Target speed" })).toHaveAttribute("aria-valuenow", "100");
    await scene.click();
    await page.keyboard.press("ArrowUp");
    await expect(scene).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(scene).not.toBeFocused();
    const controls = page.locator(".livery-drive-controls");
    const sceneBox = (await scene.boundingBox())!, controlBox = (await controls.boundingBox())!;
    expect(controlBox.y - (sceneBox.y + sceneBox.height)).toBeLessThan(48);
    await capture(page, slug, width);
  }
  await page.goto("/components/mini-driver?style=polished");
  await page.getByRole("button", { name: "Thumbs up", exact: true }).click();
  await expect(page.locator(".mini-driver").first()).toHaveAttribute("data-gesture", "thumbs-up");
  await page.getByRole("button", { name: "Pause animation", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume animation", exact: true })).toBeVisible();
  await capture(page, "mini-driver", width);
});

test("racing scenes and controls remain aligned on a tablet", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.addInitScript(() => localStorage.setItem("weakui-palette", "dark"));
  for (const slug of ["open-wheel-car", "superbike"]) {
    await page.goto(`/components/${slug}?style=polished`);
    await expect(page.locator(".livery-drive-controls")).toBeVisible();
    await capture(page, slug, 768);
  }
});
