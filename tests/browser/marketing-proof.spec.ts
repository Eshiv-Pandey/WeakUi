import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";

const slugs = ["stacked-testimonials", "collage-testimonials", "portrait-testimonials", "infinite-testimonials", "maren-testimonials", "glass-pricing", "ticket-pricing", "folder-faq", "bubble-faq", "poster-faq", "accordion-faq"];
for (const width of [1280, 390]) test(`new blocks at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 }); await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  const audit = [];
  await mkdir("out/marketing-proof", { recursive: true });
  for (const slug of slugs) {
    await page.goto(`/preview/blocks/${slug}`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll<HTMLImageElement>(".orange-block img")].map(async image => { image.loading = "eager"; await image.decode().catch(() => {}); })); });
    expect(await page.locator(".orange-block img").evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.screenshot({ path: `out/marketing-proof/${slug}-${width}.png`, fullPage: true });
    if (width === 1280) await page.locator(".orange-block").screenshot({ path: `out/marketing-proof/${slug}-thumbnail.png` });
    if (slug === "infinite-testimonials") {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.screenshot({ path: `out/marketing-proof/${slug}-moving-${width}.png`, fullPage: true });
      if (width === 1280) await page.locator(".orange-block").screenshot({ path: `out/marketing-proof/${slug}-thumbnail.png` });
      await page.emulateMedia({ reducedMotion: "reduce" });
    }
    const results = await new AxeBuilder({ page }).include(".orange-block").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    audit.push({ slug, violations: results.violations.map(violation => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })) });
  }
  await writeFile(`out/marketing-proof/a11y-${width}.json`, JSON.stringify(audit, null, 2));
  expect(errors).toEqual([]);
  expect(audit.flatMap(row => row.violations.map(violation => `${row.slug}: ${violation.id}`))).toEqual([]);
});

test("Maren cards share the portfolio design, pause for reading and support manual scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1240, height: 980 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/preview/blocks/maren-testimonials");
  const root = page.locator(".mp-reviews");
  const region = root.getByRole("region", { name: "Client testimonials" });
  const rows = root.locator(".mp-review-track");
  const playback = () => rows.evaluateAll(items => items.map(item => getComputedStyle(item).animationPlayState));
  const positions = () => rows.evaluateAll(items => items.map(item => new DOMMatrix(getComputedStyle(item).transform).m41));
  await expect(region).toHaveAttribute("data-moving", "true");
  await expect(region.getByRole("blockquote")).toHaveCount(6);
  await expect(rows).toHaveCount(2);
  const start = await positions();
  await expect.poll(async () => {
    const [top, bottom] = await positions();
    return top < start[0] && bottom > start[1];
  }).toBe(true);
  await region.hover();
  await expect.poll(playback).toEqual(["paused", "paused"]);
  await region.focus();
  await page.mouse.move(0, 0);
  await expect.poll(playback).toEqual(["paused", "paused"]);
  await page.keyboard.press("Shift+Tab");
  await expect(root.getByRole("button", { name: "Pause animations" })).toBeFocused();
  await expect.poll(playback).toEqual(["running", "running"]);
  await page.keyboard.press("Space");
  await expect(region).toHaveAttribute("data-moving", "false");
  await expect(region.locator("blockquote")).toHaveCount(6);
  await page.setViewportSize({ width: 390, height: 844 });
  await region.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await root.getByRole("button", { name: "Play animations" }).click();
  await expect(region).toHaveAttribute("data-moving", "true");
  await expect.poll(() => region.evaluate(node => node.scrollLeft)).toEqual(0);
  const quotes = await region.getByRole("blockquote").allTextContents();
  for (const path of ["/preview/blocks/maren-portfolio", "/blocks/category/testimonials#block-maren-testimonials"]) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await root.scrollIntoViewIfNeeded();
    await expect(region).toHaveAttribute("data-moving", "false");
    await expect(region.locator("blockquote")).toHaveCount(6);
    expect(await region.getByRole("blockquote").allTextContents()).toEqual(quotes);
    if (path.includes("maren-portfolio")) {
      await expect(page.locator(".wu-motion")).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: "no-preference" });
    } else {
      await root.getByRole("button", { name: "Play animations" }).click();
    }
    await expect.poll(() => rows.first().evaluate(item => getComputedStyle(item).animationName)).toEqual("mp-slide");
  }
});

test("four alternating tracks travel, pause, resume and become readable static lists", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/preview/blocks/infinite-testimonials");
  const root = page.locator(".mt-stream-root"), tracks = page.locator(".mt-stream-track");
  await expect(root).toHaveAttribute("data-motion", "running");
  expect(await page.locator(".mt-stream-row").evaluateAll(rows => rows.map(row => row.getAttribute("data-direction")))).toEqual(["left", "right", "left", "right"]);
  const positions = () => tracks.evaluateAll(elements => elements.map(element => new DOMMatrix(getComputedStyle(element).transform).m41));
  const start = await positions(); await page.waitForTimeout(350); const end = await positions();
  end.forEach((value, index) => expect(index % 2 ? value > start[index] : value < start[index]).toBe(true));
  expect(await page.locator(".mt-stream-row").evaluateAll(rows => rows.every(row => { const groups = row.querySelectorAll(".mt-stream-group"); return Math.abs(groups[0].getBoundingClientRect().width - groups[1].getBoundingClientRect().width) < 1; }))).toBe(true);
  await expect(page.getByRole("button", { name: /pause motion/i })).toHaveCount(0);
  const rows = page.getByRole("group", { name: /Testimonials row/ });
  const playback = () => tracks.evaluateAll(elements => elements.map(element => getComputedStyle(element).animationPlayState));
  await rows.nth(1).hover();
  await expect.poll(playback).toEqual(["running", "paused", "running", "running"]);
  await rows.nth(2).hover();
  await expect.poll(playback).toEqual(["running", "running", "paused", "running"]);
  await page.mouse.move(0, 0);
  await expect.poll(playback).toEqual(["running", "running", "running", "running"]);
  await page.keyboard.press("Tab");
  await rows.first().focus();
  await expect.poll(playback).toEqual(["paused", "running", "running", "running"]);
  await page.keyboard.press("Tab");
  await expect.poll(playback).toEqual(["running", "paused", "running", "running"]);
  await page.evaluate(() => { (document.activeElement as HTMLElement).blur(); const spacer = document.createElement("div"); spacer.style.height = "2000px"; document.body.append(spacer); window.scrollTo(0, 1800); });
  await expect(root).toHaveAttribute("data-motion", "paused");
  await page.evaluate(() => window.scrollTo(0, 0)); await expect(root).toHaveAttribute("data-motion", "running");
  await page.emulateMedia({ reducedMotion: "reduce" }); await expect(root).toHaveAttribute("data-motion", "reduced");
  expect(await tracks.first().evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  expect(await page.locator(".mt-stream-pill:visible").count()).toBe(12);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.locator(".mt-stream-pill:visible").evaluateAll(items => items.every(item => { const rect = item.getBoundingClientRect(); return rect.left >= 0 && rect.right <= window.innerWidth; }))).toBe(true);
});

test("FAQ summaries expand by keyboard and pricing callbacks stay on the page", async ({ page }) => {
  for (const slug of ["folder-faq", "bubble-faq", "poster-faq"]) {
    await page.goto(`/preview/blocks/${slug}`);
    const question = page.locator(".orange-block summary").last(); await question.focus(); await page.keyboard.press("Enter");
    await expect(question.locator("..")).toHaveAttribute("open", "");
    await page.keyboard.press("Space"); await expect(question.locator("..")).not.toHaveAttribute("open", "");
  }
  await page.goto("/preview/blocks/glass-pricing");
  await page.getByRole("button", { name: "Yearly" }).click(); await expect(page.getByText("$90.00", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Choose Studio" }).click();
  await expect(page.getByRole("button", { name: "Monthly" })).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("Studio selected with yearly billing.");
  await expect(page).toHaveURL(/\/preview\/blocks\/glass-pricing$/);
  await page.goto("/components/accordion"); await expect(page).toHaveURL(/\/blocks\/accordion-faq$/);
});
