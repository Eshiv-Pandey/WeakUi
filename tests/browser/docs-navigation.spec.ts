import { expect, test, type Locator, type Page } from "@playwright/test";
import { components } from "../../src/lib/components";

function desktopNavigation(page: Page) {
  return page.getByRole("complementary", { name: "Documentation sidebar", exact: true })
    .getByRole("navigation", { name: "Component navigation", exact: true });
}

async function openSearch(page: Page) {
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Search docs", exact: true });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("combobox", { name: "Search the library", exact: true });
  await expect(input).toBeFocused();
  return { dialog, input };
}

async function expectDestination(page: Page, path: string, appearance?: string, hash?: string) {
  await expect.poll(() => {
    const url = new URL(page.url());
    return { path: url.pathname, appearance: url.searchParams.get("style"), hash: url.hash };
  }).toEqual({ path, appearance: appearance ?? null, hash: hash ?? "" });
}

async function expectTreeGeometry(tree: Locator) {
  await expect(tree).toHaveAttribute("data-ready", "true");
  const metrics = await tree.evaluate(element => {
    const root = element.parentElement!, origin = root.querySelector("[data-tree-origin]")!.getBoundingClientRect();
    const items = [...root.querySelectorAll("[data-tree-item]")], last = items[items.length - 1].getBoundingClientRect();
    const base = element.querySelector<SVGPathElement>(".sidebar-tree-base")!, bounds = base.getBoundingClientRect(), svg = element.getBoundingClientRect();
    const gaps = [...root.querySelectorAll(".docs-nav-subgroup > p")].map(heading => {
      const rect = heading.getBoundingClientRect();
      return base.isPointInStroke(new DOMPoint(base.getBBox().x, rect.top + rect.height / 2 - svg.top));
    });
    return { top: bounds.top, bottom: bounds.bottom, parentBottom: origin.bottom, lastCenter: last.top + last.height / 2, stroke: parseFloat(getComputedStyle(base).strokeWidth), gaps };
  });
  expect(metrics.top).toBeGreaterThanOrEqual(metrics.parentBottom - 4);
  expect(metrics.top).toBeLessThanOrEqual(metrics.parentBottom);
  expect(metrics.bottom).toBeCloseTo(metrics.lastCenter, 0);
  expect(metrics.stroke).toBeGreaterThanOrEqual(1.5);
  expect(metrics.gaps.every(Boolean)).toBe(true);
  return metrics;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("weakui-appearance", "polished");
    localStorage.setItem("weakui-sidebar", "expanded");
  });
});

test("Getting started lives in the header and Installation leads the sidebar", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  await expect(navigation).toBeVisible();
  const offerings = navigation.getByRole("group", { name: "Main offerings", exact: true });
  await expect(offerings.getByRole("link")).toHaveText(["Components", "Blocks", "Morphing icons", "Stickers"]);
  await expect(navigation.getByRole("link", { name: "Installation", exact: true })).toHaveCount(1);
  await expect(navigation.getByText("Setup guide", { exact: true })).toHaveCount(0);
  await expect(navigation.getByRole("link", { name: "Getting started", exact: true })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "Getting started", exact: true })).toBeVisible();
  const destinations = await navigation.locator(".docs-nav-installation-link, .docs-nav-offerings a").evaluateAll(links => links
    .map(link => new URL((link as HTMLAnchorElement).href).pathname));
  expect(destinations.slice(0, 5)).toEqual([
    "/docs", "/components", "/blocks", "/components/morphing-icons", "/stickers",
  ]);
  const order = await navigation.evaluate(element => [...element.children].map(child => child.textContent));
  expect(order[0]).toContain("Installation");
  await expect(navigation.getByRole("button", { name: /^Primitives/ })).toHaveAttribute("aria-expanded", "false");
  await expect(navigation.getByRole("link", { name: "Button", exact: true, includeHidden: true })).toBeHidden();
});

test("Installation links to setup and keeps its guide sections reachable", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  await navigation.getByRole("link", { name: "Installation", exact: true }).click();
  await expectDestination(page, "/docs", "polished", "#installation");
  const toggle = navigation.getByRole("button", { name: "Collapse installation sections", exact: true });
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const theming = navigation.getByRole("link", { name: "Theming", exact: true });
  await theming.click();
  await expectDestination(page, "/docs", "polished", "#theming");
  await expect(theming).toHaveAttribute("aria-current", "location");
  await theming.press("Escape");
  await expect(navigation.getByRole("button", { name: "Expand installation sections", exact: true })).toBeFocused();
  await expect(theming).toBeHidden();
});

test("primary links loop and pause on hover while family headings retain morph icons", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page), icons = navigation.locator(".docs-nav-installation-link [data-morph-icon], .docs-nav-offerings [data-morph-icon]");
  await expect(icons).toHaveCount(5);
  const names = await icons.evaluateAll(elements => elements.map(element => element.getAttribute("data-morph-icon")));
  expect(names).toEqual(["download", "layout", "folder", "shapes", "star"]);
  const headings = navigation.locator(".docs-nav-collections > .docs-nav-group > .docs-nav-disclosure, .docs-nav-appearance > .docs-nav-group > .docs-nav-disclosure");
  for (const heading of await headings.all()) await expect(heading.locator(".docs-nav-group-icon [data-morph-icon]")).toHaveCount(1);
  await expect(navigation.getByRole("button", { name: /^Backgrounds & shaders/ }).locator("[data-morph-icon]")).toHaveAttribute("data-morph-icon", "cloud");
  for (const icon of await icons.all()) {
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    const colors = await icon.evaluate(element => [getComputedStyle(element).color, getComputedStyle(element.closest("a")!).color]);
    expect(colors[0]).toBe(colors[1]);
  }
  const link = navigation.getByRole("link", { name: "Components", exact: true }), icon = link.locator("svg");
  const initial = await icon.evaluate(element => element.innerHTML);
  await expect.poll(() => icon.evaluate(element => element.innerHTML)).not.toBe(initial);
  await link.hover();
  await expect(link).toHaveAttribute("data-docs-motion", "paused");
  const frozen = await link.evaluate(element => ({ glyph: element.querySelector("svg")!.innerHTML, wave: (element as HTMLElement).style.getPropertyValue("--docs-link-wave-x") }));
  await page.waitForTimeout(800);
  expect(await link.evaluate(element => ({ glyph: element.querySelector("svg")!.innerHTML, wave: (element as HTMLElement).style.getPropertyValue("--docs-link-wave-x") }))).toEqual(frozen);
  await link.focus();
  await page.locator(".library-sidebar-brand").hover();
  await page.waitForTimeout(400);
  await expect(link).toHaveAttribute("data-docs-motion", "paused");
  await page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link").first().focus();
  await expect(link).toHaveAttribute("data-docs-motion", "running");
  await expect.poll(() => icon.evaluate(element => element.innerHTML)).not.toBe(frozen.glyph);
  await expect(link.locator(".docs-nav-link-label")).toHaveCSS("background-clip", "text");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(navigation.locator(".docs-nav-offering-icon[data-motion='reduced']")).toHaveCount(5);
  const still = await icons.locator("path").evaluateAll(paths => paths.map(path => path.getAttribute("d")));
  await page.waitForTimeout(1600);
  expect(await icons.locator("path").evaluateAll(paths => paths.map(path => path.getAttribute("d")))).toEqual(still);
});

test("the rebrand preserves saved preferences and newer WeakUi values take precedence", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("weakui-appearance");
    localStorage.setItem("orangeui-appearance", "retro-os");
    localStorage.setItem("orangeui-palette", "light");
    localStorage.setItem("weakui-palette", "dark");
    localStorage.setItem("orangeui:palettes:test", '[{"name":"Saved","colors":["#123456"]}]');
  });
  await page.goto("/docs");
  await expect(page.locator(".header-appearance select")).toHaveValue("retro-os");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => localStorage.getItem("weakui:palettes:test"))).toBe('[{"name":"Saved","colors":["#123456"]}]');
  await expect(page.getByRole("link", { name: "WeakUi home", exact: true }).first()).toBeVisible();
});

test("Primitives can be expanded and collapsed with the keyboard", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  const primitives = navigation.getByRole("button", { name: /^Primitives/ });
  await primitives.focus();
  await primitives.press("Enter");
  await expect(primitives).toHaveAttribute("aria-expanded", "true");
  await expect(navigation.getByRole("link", { name: "Button", exact: true })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Input", exact: true })).toBeVisible();
  const tree = primitives.locator("..").locator(".sidebar-tree-lines");
  const metrics = await expectTreeGeometry(tree);
  expect(metrics.gaps.length).toBeGreaterThan(1);
  await primitives.press("Space");
  await expect(primitives).toHaveAttribute("aria-expanded", "false");
  await expect(primitives).toBeFocused();
  await expect(navigation.getByRole("link", { name: "Button", exact: true, includeHidden: true })).toBeHidden();
  await expect(tree).toHaveCount(0);
});

test("sidebar line pulse travels down, pauses offscreen and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  await navigation.getByRole("button", { name: "Expand installation sections", exact: true }).click();
  const tree = navigation.locator(".docs-nav-installation .sidebar-tree-lines"), gradient = tree.locator("linearGradient");
  await expectTreeGeometry(tree);
  await expect(tree).toHaveAttribute("data-motion", "running");
  const first = Number(await gradient.getAttribute("y2"));
  await expect.poll(async () => Number(await gradient.getAttribute("y2"))).toBeGreaterThan(first + 12);
  const primitives = navigation.getByRole("button", { name: /^Primitives/ });
  await primitives.click();
  const longTree = primitives.locator("..").locator(".sidebar-tree-lines[data-ready]");
  const lastChild = await longTree.locator(".sidebar-tree-base").evaluate(element => { const bounds = (element as SVGPathElement).getBBox(); return bounds.y + bounds.height; });
  await expect.poll(async () => Number(await longTree.locator("linearGradient").getAttribute("y2")), { timeout: 9000 }).toBeGreaterThan(lastChild);
  const sidebar = page.getByRole("complementary", { name: "Documentation sidebar", exact: true }).locator(".library-sidebar-scroll");
  await sidebar.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(tree).toHaveAttribute("data-motion", "paused");
  const paused = await gradient.getAttribute("y2");
  await page.waitForTimeout(180);
  expect(await gradient.getAttribute("y2")).toBe(paused);
  await sidebar.evaluate(element => { element.scrollTop = 0; });
  await expect(tree).toHaveAttribute("data-motion", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(tree).toHaveAttribute("data-motion", "reduced");
  await expect(tree.locator(".sidebar-tree-base")).toBeVisible();
  await expect(tree.locator(".sidebar-tree-pulse")).toHaveCSS("display", "none");
  await navigation.getByRole("button", { name: "Collapse installation sections", exact: true }).click();
  await expect(tree).toHaveCount(0);
});

test("block category connectors reach the final block and keep direct links", async ({ page }) => {
  await page.goto("/blocks/category/hero");
  const category = desktopNavigation(page).locator(".bc-nav-category[data-active='true']");
  await expectTreeGeometry(category.locator(".sidebar-tree-lines"));
  const destination = await category.locator(".bc-nav-items a").last().getAttribute("href");
  await category.locator(".bc-nav-items a").last().click();
  await expectDestination(page, "/blocks/category/hero", undefined, new URL(destination!, page.url()).hash);
});

test("sidebar hover shows one live preview and links remain direct", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  await navigation.getByRole("link", { name: "Morphing icons", exact: true }).hover();
  const preview = page.locator(".docs-link-preview");
  await expect(preview).toHaveCount(1);
  await expect(preview.locator("[data-morph-icon]").first()).toBeVisible();
  await navigation.getByRole("button", { name: /^Primitives/ }).click();
  const input = navigation.getByRole("link", { name: "Input", exact: true });
  await input.hover();
  await expect(preview).toHaveCount(1);
  await expect(preview.locator(".docs-preview-caption strong")).toHaveText("Input");
  await input.click();
  await expectDestination(page, "/components/input", "polished");
  await expect(preview).toHaveCount(0);
});

test("morph inspector uses the full panel width for editing", async ({ page }) => {
  await page.goto("/components/morphing-icons?style=polished");
  const controls = page.locator(".workspace-controls .morph-icon-controls");
  await expect(controls).toBeVisible();
  const bounds = await controls.evaluate(element => ({ width: element.clientWidth, content: element.scrollWidth }));
  expect(bounds.width).toBeGreaterThan(260);
  expect(bounds.content).toBeLessThanOrEqual(bounds.width + 1);
  for (const label of ["Icon size", "Stroke", "Duration"]) {
    const range = controls.getByRole("slider", { name: label, exact: true });
    expect((await range.boundingBox())?.width).toBeGreaterThan(200);
  }
  await controls.getByRole("button", { name: "Close", exact: true }).click();
  await expect(controls.locator(".morph-state-picker button").last()).toHaveAttribute("aria-pressed", "true");
});

for (const destination of [
  { path: "/components/button", group: /^Primitives/ },
  { path: "/components/film-strip", group: /^Photos & galleries/ },
]) {
  test(`direct navigation opens the active ancestry for ${destination.path}`, async ({ page }) => {
    await page.goto(`${destination.path}?style=polished`);
    const navigation = desktopNavigation(page);
    await expect(navigation.getByRole("button", { name: destination.group })).toHaveAttribute("aria-expanded", "true");
    const current = navigation.locator(`a[href^="${destination.path}?"]`);
    await expect(current).toBeVisible();
    await expect(current).toHaveAttribute("aria-current", "page");
  });
}

test("component navigation opens the preview and only scrolls to documentation on request", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/pixel-image-generation");
  await page.getByRole("link", { name: "Read component documentation", exact: true }).click();
  await expect(page.locator("#component-api")).toBeInViewport();
  // A transient scroll into the guide is visible even if a later frame resets the page.
  await page.evaluate(() => {
    const scrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (this.closest(".component-documentation")) performance.mark("guide-scroll");
      scrollIntoView.call(this, options);
    };
  });
  await desktopNavigation(page).getByRole("link", { name: "Image Generation", exact: true }).click();
  await expectDestination(page, "/components/image-generation", "polished");
  await expect(page.getByRole("region", { name: "Image Generation playground" })).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => performance.getEntriesByName("guide-scroll").length)).toBe(0);

  await page.getByRole("link", { name: "Read component documentation", exact: true }).click();
  await expect(page.locator("#component-api")).toBeInViewport();
  await page.goto("/components/image-generation#component-api");
  await expect(page.locator("#component-api")).toBeInViewport();
  await page.reload();
  await expect(page.locator("#component-api")).toBeInViewport();
});

test("every catalog component has one destination across the documentation groups", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const navigation = desktopNavigation(page);
  await expect(navigation).toBeVisible();
  // The public catalog is the independent inventory. Stickers have a dedicated collection route.
  const expected = [...new Set(components.map(component => component.slug === "sticker-pack"
    ? "/stickers" : `/components/${component.slug}`))].sort();
  const actual = await navigation.locator("a[href]").evaluateAll(links => links
    .map(link => new URL((link as HTMLAnchorElement).href).pathname)
    .filter(path => path === "/stickers" || path.startsWith("/components/")));
  expect(actual.sort()).toEqual(expected);
  expect(new Set(actual).size).toBe(actual.length);
});

for (const destination of [
  { query: "Button", option: /^Button\b/, path: "/components/button", appearance: "polished" },
  { query: "Stickers", option: /^Stickers\b/, path: "/stickers" },
  { query: "Morphing icons", option: /^Morphing icons\b/, path: "/components/morphing-icons", appearance: "polished" },
]) {
  test(`Ctrl+K finds and opens ${destination.query}`, async ({ page }) => {
    await page.goto("/docs?style=polished");
    const { dialog, input } = await openSearch(page);
    await input.fill(destination.query);
    await expect(dialog.getByRole("option", { name: destination.option })).toHaveAttribute("aria-selected", "true");
    await input.press("Enter");
    await expectDestination(page, destination.path, destination.appearance);
    await expect(dialog).toBeHidden();
    await expect(page.locator("#library-main")).toBeVisible();
  });
}

test("command search recovers from no results without reopening the dialog", async ({ page }) => {
  await page.goto("/docs?style=polished");
  const { dialog, input } = await openSearch(page);
  await input.fill("zzznothing-3476");
  await expect(dialog.getByRole("option")).toHaveCount(0);
  await expect(dialog.getByText("No results found.", { exact: true })).toBeVisible();
  await input.fill("Button");
  await expect(dialog.getByRole("option", { name: /^Button\b/ })).toBeVisible();
  await input.press("Enter");
  await expectDestination(page, "/components/button", "polished");
  await expect(dialog).toBeHidden();
});

test("setup links retain appearance and native anchors retain the complete docs URL", async ({ page }) => {
  await page.goto("/components/button?style=neobrutalism");
  await expect(page.getByRole("combobox", { name: "Component appearance", exact: true })).toHaveValue("neobrutalism");
  let navigation = desktopNavigation(page);
  await navigation.getByRole("button", { name: "Expand installation sections", exact: true }).click();
  const installation = navigation.getByRole("link", { name: "Installation", exact: true });
  await expect(installation).toHaveAttribute("href", "/docs?style=neobrutalism#installation");
  await installation.click();
  await expectDestination(page, "/docs", "neobrutalism", "#installation");
  await expect(page.locator("#installation")).toBeVisible();
  navigation = desktopNavigation(page);
  const theming = navigation.getByRole("link", { name: "Theming", exact: true });
  await expect(theming).toHaveAttribute("href", "#theming");
  const onThisPage = page.getByRole("navigation", { name: "On this page", exact: true });
  await expect(onThisPage.getByRole("link")).toHaveCount(6);
  for (const id of ["installation", "source-structure", "appearances", "theming", "accessibility", "license"]) {
    await expect(onThisPage.locator(`a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
  await onThisPage.getByRole("link", { name: "Theming", exact: true }).click();
  await expectDestination(page, "/docs", "neobrutalism", "#theming");
  await expect(page.locator("#theming")).toBeVisible();
  await expect(theming).toHaveAttribute("aria-current", "location");
});

test("command search retains appearance when navigating to a setup anchor", async ({ page }) => {
  await page.goto("/components/button?style=terminal");
  await expect(page.getByRole("combobox", { name: "Component appearance", exact: true })).toHaveValue("terminal");
  const { dialog, input } = await openSearch(page);
  await input.fill("Installation");
  await dialog.getByRole("option", { name: /^Installation\b/ }).click();
  await expectDestination(page, "/docs", "terminal", "#installation");
  await expect(page.locator("#installation")).toBeVisible();
});

test("mobile navigation closes on route selection and restores focus after keyboard dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs?style=polished");
  const trigger = page.getByRole("button", { name: "Open documentation navigation", exact: true });
  await trigger.click();
  const sheet = page.getByRole("dialog", { name: "WeakUi navigation", exact: true });
  await expect(sheet).toBeVisible();
  const navigation = sheet.getByRole("navigation", { name: "Component navigation", exact: true });
  const primitives = navigation.getByRole("button", { name: /^Primitives/ });
  await primitives.focus();
  await primitives.press("Enter");
  await expect(sheet).toBeVisible();
  await navigation.getByRole("link", { name: "Button", exact: true }).click();
  await expectDestination(page, "/components/button", "polished");
  await expect(sheet).toBeHidden();
  await expect(page.getByTestId("live-demo")).toBeVisible();
  // The component route mounts a new shell. Test focus return within that mounted shell.
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await trigger.press("Enter");
  await expect(sheet).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const width of [320, 390, 1440]) for (const theme of ["light", "dark"] as const) {
  test(`docs navigation fits ${width}px in the ${theme} palette`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(palette => localStorage.setItem("weakui-palette", palette), theme);
    for (const route of ["/docs?style=polished", "/components/button?style=polished", "/stickers", "/blocks"]) {
      await page.goto(route);
      await expect(page.locator("#library-main")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() => document.fonts.ready);
      const size = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        page: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      }));
      expect(size.page, `${route} must not overflow at ${width}px in ${theme}`).toBeLessThanOrEqual(size.viewport + 1);
      if (width < 768) {
        await page.getByRole("button", { name: "Open documentation navigation", exact: true }).click();
        const sheet = page.getByRole("dialog", { name: "WeakUi navigation", exact: true });
        await expect(sheet).toBeVisible();
        const bounds = await sheet.evaluate(element => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, width: element.clientWidth, content: element.scrollWidth };
        });
        expect(bounds.left).toBeGreaterThanOrEqual(-1);
        expect(bounds.right).toBeLessThanOrEqual(width + 1);
        expect(bounds.content).toBeLessThanOrEqual(bounds.width + 1);
        await page.keyboard.press("Escape");
        await expect(sheet).toBeHidden();
      }
    }
  });
}

for (const route of [
  "/stickers",
  "/components/morphing-icons?style=polished",
  "/components/liquid-metal?style=polished",
  "/components/film-strip?style=polished",
  "/components/mini-driver?style=polished",
  "/blocks",
  "/blocks/category/auth",
]) {
  test(`documentation shell smoke: ${route}`, async ({ page }) => {
    const runtimeErrors: string[] = [];
    page.on("pageerror", error => runtimeErrors.push(error.message));
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(desktopNavigation(page)).toBeVisible();
    const main = page.locator("#library-main");
    await expect(main).toBeVisible();
    const heading = route.startsWith("/blocks/category/")
      ? main.locator(".bc-collection-heading > h1")
      : main.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCount(1);
    if (route.startsWith("/components/")) await expect(page.getByTestId("live-demo")).toBeVisible();
    else await expect(heading).toBeVisible();
    if (route.startsWith("/blocks")) {
      await expect(desktopNavigation(page).getByRole("region", { name: "Block categories", exact: true })).toBeVisible();
      await expect(desktopNavigation(page).getByRole("button", { name: /^Primitives/ })).toHaveAttribute("aria-expanded", "false");
    }
    expect(runtimeErrors).toEqual([]);
  });
}
