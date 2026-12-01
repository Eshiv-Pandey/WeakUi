import { expect, test, type Page } from "@playwright/test";

// The shared launch config owns the server, appearance matrix and browser lifecycle.
test.use({ viewport: { width: 1366, height: 768 } });

async function openDemo(page: Page, slug: string) {
  await page.goto(`/components/${slug}?style=polished`);
  const demo = page.getByTestId("live-demo");
  await expect(demo).toBeVisible();
  return demo;
}

test("navigation menu exposes current destinations, disabled links and keyboard dismissal", async ({ page }) => {
  const demo = await openDemo(page, "navigation-menu");
  const trigger = demo.getByRole("button", { name: "Workspace", exact: true });
  await trigger.focus();
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(demo.getByRole("link", { name: /^Members/ })).toHaveAttribute("aria-disabled", "true");
  await demo.getByRole("link", { name: /^Activity/ }).click();
  await expect(demo.locator(".demo-feedback")).toHaveText("Activity selected in this preview.");
  await trigger.focus();
  await trigger.press("Escape");
  await trigger.press("Enter");
  await expect(demo.getByRole("link", { name: /^Activity/ })).toHaveAttribute("aria-current", "page");
  await trigger.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("navbar actions and mobile navigation update the demo and restore focus", async ({ page }) => {
  let demo = await openDemo(page, "navbar");
  await demo.getByRole("button", { name: "Account", exact: true }).click();
  await expect(demo.locator(".demo-feedback")).toHaveText("Account selected in this preview.");
  await page.setViewportSize({ width: 390, height: 844 });
  demo = page.getByTestId("live-demo");
  const trigger = demo.getByRole("button", { name: "Open main navigation", exact: true });
  await trigger.click();
  const sheet = page.getByRole("dialog", { name: "Main navigation", exact: true });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("navigation", { name: "Main navigation mobile", exact: true })).toBeVisible();
  await sheet.getByRole("link", { name: /^Activity/ }).click();
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(demo.locator(".demo-feedback")).toHaveText("Activity selected in this preview.");
});

test("sidebar collapse preserves named links and mobile selection closes its sheet", async ({ page }) => {
  const demo = await openDemo(page, "sidebar");
  await demo.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await expect(demo.locator(".ui-sidebar")).toHaveAttribute("data-collapsed", "true");
  await expect(demo.getByRole("link", { name: /^Overview/ })).toHaveAttribute("aria-current", "page");
  await expect(demo.getByRole("button", { name: "Workspace settings", exact: true })).toHaveCount(0);
  await demo.getByRole("button", { name: "Expand sidebar", exact: true }).click();
  await expect(demo.getByRole("button", { name: "Workspace settings", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const trigger = demo.getByRole("button", { name: "Navigation", exact: true });
  await trigger.click();
  const sheet = page.getByRole("dialog", { name: "Studio navigation", exact: true });
  await sheet.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(demo.locator(".demo-feedback")).toHaveText("Settings selected in this preview.");
});

test("context menu supports Shift+F10, enabled action keys and Escape focus return", async ({ page }) => {
  const demo = await openDemo(page, "context-menu");
  const trigger = demo.getByRole("button", { name: /^Studio notes/ });
  await trigger.focus();
  await trigger.press("Shift+F10");
  const menu = page.getByRole("menu", { name: "Project actions", exact: true });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Share", exact: true })).toHaveAttribute("aria-disabled", "true");
  await menu.getByRole("menuitem", { name: "Rename", exact: true }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitem", { name: "Duplicate", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(demo.locator(".demo-feedback")).toHaveText("Duplicate selected in this preview.");
  await expect(trigger).toBeFocused();
  await trigger.press("Shift+F10");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("hover card exposes a supplementary description on keyboard focus", async ({ page }) => {
  const demo = await openDemo(page, "hover-card");
  const trigger = demo.getByRole("link", { name: "Jamie Reed", exact: true });
  await trigger.focus();
  const card = page.getByRole("note");
  await expect(card).toBeVisible();
  await expect(trigger).toHaveAccessibleDescription(/Design systems engineer/);
  await page.keyboard.press("Tab");
  await expect(card).toBeHidden();
});

test("scroll area scrolls its named viewport with native keyboard keys", async ({ page }) => {
  const demo = await openDemo(page, "scroll-area");
  const region = demo.getByRole("region", { name: "Recent workspace activity", exact: true });
  await region.focus();
  await region.press("End");
  await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await region.press("Home");
  await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBe(0);
});

test("carousel keys, boundary controls and manual loop preserve inactive slide semantics", async ({ page }) => {
  const demo = await openDemo(page, "carousel");
  const viewport = demo.locator(".ui-carousel-viewport");
  await viewport.focus();
  await viewport.press("ArrowRight");
  await expect(demo.locator(".ui-carousel-status")).toHaveText("2 / 3");
  await expect(demo.locator(".ui-carousel-slide").first()).toHaveAttribute("inert", "");
  await expect(demo.locator(".ui-carousel-slide").nth(1)).toHaveAttribute("aria-hidden", "false");
  await viewport.press("End");
  await expect(demo.getByRole("button", { name: "Next slide", exact: true })).toBeDisabled();
  await demo.getByRole("switch", { name: "Loop slides", exact: true }).click();
  await demo.getByRole("button", { name: "Next slide", exact: true }).click();
  await expect(demo.locator(".ui-carousel-status")).toHaveText("1 / 3");
});

test("code block keeps display controls separate from the exact clipboard fallback", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new DOMException("Clipboard denied for this test", "NotAllowedError"); } } }));
  const demo = await openDemo(page, "code-block");
  await demo.getByRole("button", { name: "Copy code", exact: true }).click();
  const fallback = demo.getByRole("textbox", { name: "Code to copy", exact: true });
  await expect(fallback).toBeVisible();
  await expect(fallback).toBeFocused();
  const original = await fallback.inputValue();
  expect(original).toContain('const palette = ["orange", "mint", "sky"];');
  expect(original.endsWith("\n")).toBe(true);
  expect(await fallback.evaluate((element: HTMLTextAreaElement) => element.selectionEnd - element.selectionStart)).toBe(original.length);
  await demo.getByRole("switch", { name: "Line numbers", exact: true }).click();
  await expect(demo.locator(".ui-code-line-number")).toHaveCount(0);
  await demo.getByRole("switch", { name: "Wrap long lines", exact: true }).click();
  await expect(demo.locator(".ui-code-block")).toHaveAttribute("data-wrap", "true");
  await expect(fallback).toHaveValue(original);
});

test("streaming messages preserve stopped content and complete the local example", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  const demo = await openDemo(page, "streaming-message");
  const properties = page.getByRole("complementary", { name: "Component properties" });
  const message = demo.getByRole("article", { name: "Assistant", exact: true }), content = message.locator(".ai-message-content");
  await demo.getByRole("button", { name: "Replay response", exact: true }).waitFor();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await demo.getByRole("button", { name: "Replay response", exact: true }).click();
  await expect(content).toHaveAttribute("aria-busy", "true");
  await page.clock.runFor(640);
  await expect(content).toContainText("smallest useful");
  await properties.getByRole("button", { name: "Stop response", exact: true }).click();
  await expect(message.getByRole("status")).toHaveText("Response stopped");
  const partial = await content.innerText();
  await page.clock.runFor(250); await expect(content).toHaveText(partial);
  await expect(content).not.toHaveAttribute("aria-live"); await expect(content).not.toHaveAttribute("aria-busy");
  await properties.getByRole("button", { name: "Reset response", exact: true }).click();
  await expect(message.getByRole("status")).toHaveText("Ready to preview");
  await properties.getByRole("button", { name: "Start response", exact: true }).click();
  await page.clock.runFor(3200);
  await expect(message.getByRole("status")).toHaveText("Response complete", { timeout: 10_000 });
  await expect(content).toContainText("viewport shrinks.");
});

test("prompt composer preserves composition, files, models and exact drafts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  const demo = await openDemo(page, "ai-prompt-composer"), input = demo.getByRole("textbox", { name: "Message", exact: true });
  await input.fill("First line");
  await input.dispatchEvent("keydown", { key: "Enter", code: "Enter", isComposing: true }); await expect(input).toHaveValue("First line");
  await input.press("Shift+Enter"); await input.pressSequentially("Second line"); await expect(input).toHaveValue("First line\nSecond line");
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await input.press("Enter"); await expect(input).toHaveValue("");
  await page.clock.runFor(800);
  await expect(demo.getByRole("article", { name: "You" }).locator(".ai-message-content")).toHaveText("First line Second line");
  await expect(demo.getByRole("article", { name: "Assistant" }).getByRole("status")).toHaveText("Responding");
  await demo.getByRole("button", { name: "Stop response", exact: true }).click();
  await expect(demo.getByRole("article", { name: "Assistant" }).getByRole("status")).toHaveText("Response stopped");
  await demo.locator('input[type="file"]').setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("Local attachment") });
  await expect(demo.getByText("notes.txt", { exact: true })).toBeVisible();
  await demo.getByRole("button", { name: "Remove notes.txt", exact: true }).click();
  await expect(demo.getByText("notes.txt", { exact: true })).toHaveCount(0);
  await demo.getByRole("combobox", { name: "Response model", exact: true }).selectOption("detail");
  await expect(demo.getByRole("combobox", { name: "Response model", exact: true })).toHaveValue("detail");
});

test("tool receipts expose named data and controlled recovery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const demo = await openDemo(page, "tool-call-card");
  await demo.getByRole("button", { name: /^Search component files/ }).click();
  await expect(demo.getByRole("region", { name: "Search component files input", exact: true })).toContainText("theme tokens");
  await expect(demo.getByRole("region", { name: "Search component files output", exact: true })).toContainText("tokens.css");
  await page.getByRole("complementary", {name: "Component properties"}).getByRole("combobox", { name: "Tool state", exact: true }).selectOption("error");
  await expect(demo.getByRole("alert")).toHaveText("The source is unavailable. Try the example again.");
  await demo.getByRole("button", { name: "Retry search", exact: true }).click();
  await expect(demo.locator(".ai-tool-state")).toHaveText("Running");
  await expect(demo.getByRole("alert")).toHaveCount(0);
  await expect(demo.locator(".ai-tool-state")).toHaveText("Complete");
});

test("thinking loader honors live motion preference and explicit pause", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const demo = await openDemo(page, "thinking-indicator"), indicator = demo.locator(".ui-thinking-indicator");
  await indicator.scrollIntoViewIfNeeded(); await expect(indicator).toHaveAttribute("data-motion", "running");
  const animate = page.getByRole("complementary", {name: "Component properties"}).getByRole("checkbox", { name: "Animate indicator", exact: true });
  await animate.uncheck();
  await expect(indicator).toHaveAttribute("data-motion", "paused"); await expect(indicator).toHaveText("Thinking paused");
  await animate.check();
  await page.emulateMedia({ reducedMotion: "reduce" }); await expect(indicator).toHaveAttribute("data-motion", "reduced");
  expect(await indicator.locator(".ui-thinking-dots > span").first().evaluate(element => getComputedStyle(element).animationName)).toBe("none");
});

test("plans replay and stop while approvals wait for explicit decisions", async ({ page }) => {
  let demo = await openDemo(page, "agent-plan");
  await expect(demo.getByRole("status")).toHaveText("3 of 3 steps complete");
  await demo.getByRole("checkbox", { name: /Refine the layout/ }).uncheck();
  await expect(demo.getByRole("status")).toContainText("2 of 3 steps complete");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await demo.getByRole("button", { name: "Run plan", exact: true }).click();
  await expect(demo.getByRole("button", { name: "Stop plan", exact: true })).toBeVisible();
  await demo.getByRole("button", { name: "Stop plan", exact: true }).click();
  demo = await openDemo(page, "approval-card");
  const decision = demo.locator(".approval-card");
  await expect(decision).toHaveAttribute("data-status", "pending");
  await decision.getByRole("button", { name: "Allow", exact: true }).click(); await expect(decision.getByRole("status")).toHaveText("Allowed");
  await page.getByRole("complementary", {name: "Component properties"}).getByRole("button", { name: "Reset decision", exact: true }).click();
  await decision.getByRole("button", { name: "Deny", exact: true }).click(); await expect(decision.getByRole("status")).toHaveText("Denied");
});

test("image previews reveal supplied progress and edits keep exact decisions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let demo = await openDemo(page, "image-generation");
  await demo.getByRole("button", {name: "Replay generation"}).click();
  const progress = demo.getByRole("progressbar");
  await expect.poll(async () => Number(await progress.getAttribute("value"))).toBeGreaterThan(0);
  await demo.getByRole("button", {name: "Pause preview", exact: true}).click();
  const paused = await progress.getAttribute("value");
  await page.waitForTimeout(200);
  await expect(progress).toHaveAttribute("value", paused!);
  const properties = page.getByRole("complementary", {name: "Component properties"});
  await properties.getByRole("button", { name: "Show completed image", exact: true }).click();
  await expect(demo.getByRole("button", { name: "Download image", exact: true })).toBeEnabled();
  demo = await openDemo(page, "inline-diff");
  await demo.getByRole("button", { name: "Accept", exact: true }).click(); await expect(demo.getByRole("status")).toHaveText("Edit accepted");
  await properties.getByRole("button", { name: "Reset edit", exact: true }).click();
  await demo.getByRole("button", { name: "Reject", exact: true }).click(); await expect(demo.getByRole("status")).toHaveText("Edit rejected");
});

test("chat appends caller-owned messages and an explicit example reply", async ({ page }) => {
  const demo = await openDemo(page, "ai-chat");
  await demo.getByRole("textbox", { name: "Message", exact: true }).fill("Review this component");
  await demo.getByRole("button", { name: "Send message", exact: true }).click();
  await expect(demo.getByRole("region", { name: "Conversation", exact: true })).toContainText("Review this component");
  await page.getByRole("complementary", {name: "Component properties"}).getByRole("button", { name: "Add example reply", exact: true }).click();
  await expect(demo.getByRole("region", { name: "Conversation", exact: true })).toContainText("viewport shrinks.");
});

test("orb opens a chat panel with Escape focus return and pixel result exposes state", async ({ page }) => {
  let demo = await openDemo(page, "chat-orb");
  const trigger = demo.getByRole("button", { name: "Open chat", exact: true });
  await trigger.click(); const panel = page.getByRole("dialog", { name: "Workspace helper", exact: true });
  await expect(panel).toBeVisible(); await page.keyboard.press("Escape"); await expect(panel).toHaveCount(0); await expect(trigger).toBeFocused();
  demo = await openDemo(page, "pixel-image-generation");
  await page.getByRole("complementary", {name: "Component properties"}).getByRole("button", { name: "Reveal full image", exact: true }).click();
  await expect(demo.getByRole("img", { name: "Sunlight passing through a green forest", exact: true })).toBeVisible();
});
