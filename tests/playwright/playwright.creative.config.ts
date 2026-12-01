import path from "node:path";
import { defineConfig } from "@playwright/test";
import viewport from "./playwright.viewport.config";

const evidence = process.env.WEAKUI_EVIDENCE_DIR;
const evidenceDir = evidence ? path.resolve(__dirname, "../..", evidence) : undefined;

export default defineConfig(viewport, {
  testMatch: /creative\.spec\.ts$/,
  outputDir: evidenceDir ? `${evidenceDir}/test-results` : "../../out/batch-2/browser-results",
  timeout: 180_000,
  workers: 1,
  fullyParallel: false,
  reporter: [["list"], ["json", { outputFile: evidenceDir ? `${evidenceDir}/test-report.json` : "../../out/batch-2/browser-report.json" }]],
  use: {
    actionTimeout: 10_000,
    launchOptions: { args: ["--mute-audio", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  },
});
