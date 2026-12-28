import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("the catalogue uses the docs header, one sticker chevron and working search shortcuts", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const subject of ["components", "blocks", "stickers"]) {
      await page.goto("/" + subject);
      const input = page.locator(".catalogue-search input");
      const toggle = page.locator(".dp-bar .theme-toggle");
      await expect(toggle).toBeVisible();
      await expect(toggle.locator("svg")).toHaveCSS("width", "17px");
      const mode = await toggle.getAttribute("aria-label");
      await toggle.click();
      await expect(toggle).not.toHaveAttribute("aria-label", mode!);
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode!.includes("dark") ? "dark" : "light");
      await page.keyboard.press("/");
      await expect(input).toBeFocused();
      await input.fill(subject === "blocks" ? "Spindle" : subject === "components" ? "Button" : "heart");
      if (subject === "blocks") await expect(page.locator(".block-card")).toHaveAttribute("href", "/blocks/spindle-studio");
      if (subject === "stickers") {
        const category = page.locator("#sticker-category");
        await expect(page.locator(".sticker-category svg")).toHaveCount(0);
        const indicator = await category.evaluate(select => {
          const appearance = getComputedStyle(select).appearance;
          return appearance === "none" || (appearance === "base-select" && getComputedStyle(select, "::picker-icon").display === "none");
        });
        expect(indicator).toBe(true);
        await expect(category).not.toHaveCSS("background-image", "none");
        await expect(page.locator(".sticker-results")).toContainText(/heart/i);
      }
      await page.locator(".catalogue-search button").click();
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
      await page.keyboard.press("Control+k");
      await expect(page.getByRole("dialog", { name: /Search docs/i })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
});

test("compact search hints fit and the component picker stays visible on tablets", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const subject of ["stickers", "components"]) {
    await page.goto("/" + subject);
    const field = page.locator(".catalogue-search input");
    await expect(field).toHaveAttribute("placeholder", "search");
    await expect(field).toHaveAccessibleName(new RegExp(subject, "i"));
  }
  await page.setViewportSize({ width: 920, height: 820 });
  await expect(page.locator(".catalogue-context .header-appearance select")).toBeVisible();
  await expect(page.locator(".catalogue-search input")).toHaveAttribute("placeholder", "search components");
});

test("docs navigation and outline are readable in either theme", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/installation");
  for (const mode of ["light", "dark"]) {
    await page.evaluate(mode => { document.documentElement.dataset.theme = mode; }, mode);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of [".dp-nh", ".dp-doc-toc h2"]) {
      const heading = page.locator(selector).first();
      await expect(heading).toBeVisible();
      await expect(heading).toHaveCSS("font-family", /Geist Mono/);
      expect(Number(await heading.evaluate(node => getComputedStyle(node).fontWeight))).toBeGreaterThanOrEqual(500);
    }
    const report = await new AxeBuilder({ page }).include(".dp-docs-nav").include(".dp-doc-toc").withRules(["color-contrast"]).analyze();
    expect(report.violations).toEqual([]);
  }
});

test("Spindle ribbon, testimonial controls, case studies and repeated home links", async ({ page }) => {
  await page.goto("/preview/blocks/spindle-studio");
  const frame = page.locator(".sp-strip > div").first();
  const matrix = () => frame.evaluate(node => node.style.transform);
  await expect.poll(matrix).toContain("matrix3d");
  const first = await matrix();
  await expect(page.locator(".sp-drag, .wu-motion")).toHaveCount(0);
  await page.getByRole("group", { name: "Studio photo ribbon" }).press("ArrowRight");
  await expect.poll(matrix).not.toEqual(first);
  const second = await matrix();
  await page.locator(".sp-strip").hover();
  await page.mouse.down();
  await page.mouse.move(350, 300, { steps: 5 });
  await page.mouse.up();
  await expect.poll(matrix).not.toEqual(second);
  await page.getByRole("button", { name: "Next testimonial" }).click();
  await expect(page.locator(".sp-controls")).toContainText("02 / 05");
  await page.getByRole("link", { name: "Back to the top" }).click();
  await expect(page.locator(".sp-hero")).toBeInViewport();
  await page.getByRole("link", { name: "Back to the top" }).click();
  await expect(page.locator(".sp-hero")).toBeInViewport();
  await page.locator(".sp-head nav a").first().click();
  await page.locator('a[href="#spindle/work/afterglow"]').first().click();
  await expect(page.locator(".sp-case h1")).toHaveText("Afterglow");
  await page.goBack();
  await expect(page.locator('a[href="#spindle/work/afterglow"]').first()).toBeVisible();
});

test("Maren links to notes and carries service choice through to the contact form", async ({ page }) => {
  await page.goto("/preview/blocks/maren-portfolio");
  await page.getByRole("link", { name: "View projects" }).click();
  await expect(page.locator(".mp-work")).toBeFocused();
  await page.locator(".mp-note-list a").first().click();
  await expect(page.locator("h1")).toHaveText("What goes in a good design brief?");
  await page.locator(".mp-bar nav").getByText("Services", { exact: true }).click();
  await expect(page.locator(".mp-services")).toBeFocused();
  await page.locator(".mp-service-list a").nth(1).click();
  await expect(page.locator('select[name="service"]')).toHaveValue(/website design/i);
  await page.locator(".wu-questions summary").first().click();
  await expect(page.locator(".wu-questions details").first()).toHaveJSProperty("open", true);
});

for (const slug of ["spindle-studio", "maren-portfolio"]) {
  test(slug + " mobile navigation follows the menu button and preserves keyboard focus", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/preview/blocks/" + slug);
    await expect(page.locator(".wu-site")).toHaveAttribute("data-paused", "true");
    const menu = page.getByRole("button", { name: "Open menu" });
    await menu.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.locator(".wu-site header nav a").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.click();
    await page.locator(".wu-site header nav").getByText("Contact", { exact: true }).click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await page.locator(".wu-inquiry [type=submit]").click();
    await expect(page.locator('.wu-inquiry input[name="name"]')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
}
