import { defineConfig, devices } from "@playwright/test";
import viewport from "./playwright.viewport.config";

export default defineConfig(viewport, {
  testMatch: /iteration-experience\.spec\.ts$/,
  workers: 1,
  fullyParallel: false,
  outputDir: "../../out/iteration/experience-results",
  reporter: [["list"], ["html", { outputFolder: "../../out/iteration/experience-report", open: "never" }]],
  projects: [
    { name: "desktop-chromium", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "mobile-webkit", use: { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } } },
  ],
});
