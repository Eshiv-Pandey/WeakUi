/**
 * WeakUi Launch Video Recorder
 * Visits weakui.vercel.app pages via Playwright and records a real video.
 */
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'out', 'launch-video');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE = 'https://weakui.vercel.app';

// Scenes: [url, waitMs, label]
const SCENES = [
  { url: '/',                                        wait: 4000, label: 'Landing' },
  { url: '/components',                              wait: 5000, label: 'Components' },
  { url: '/components/emberling?style=polished',     wait: 4000, label: 'Emberling' },
  { url: '/components/mascot-avatar?style=polished', wait: 4000, label: 'MascotAvatar' },
  { url: '/components/character-avatar?style=polished', wait: 4000, label: 'CharacterAvatar' },
  { url: '/components/open-wheel-car?style=polished',wait: 4000, label: 'OpenWheelCar' },
  { url: '/components/superbike?style=polished',     wait: 4000, label: 'Superbike' },
  { url: '/components/anime-fire?style=polished',    wait: 4000, label: 'AnimeFire' },
  { url: '/components/flowing-water?style=polished', wait: 4000, label: 'FlowingWater' },
  { url: '/components/drifting-clouds?style=polished', wait: 4000, label: 'DriftingClouds' },
  { url: '/components/grain-gradient?style=polished',wait: 4000, label: 'GrainGradient' },
  { url: '/components/morphing-icons?style=polished',wait: 5000, label: 'MorphingIcons' },
  { url: '/stickers',                                wait: 5000, label: 'Stickers' },
  { url: '/blocks',                                  wait: 4000, label: 'Blocks' },
  { url: '/components/ai-chat?style=polished',       wait: 5000, label: 'AIChat' },
  { url: '/components/vinyl-player?style=polished',  wait: 4000, label: 'VinylPlayer' },
  { url: '/components/gamer-boy?style=polished',     wait: 4000, label: 'GamerBoy' },
];

(async () => {
  console.log('🎬 Launching Playwright...');

  const browser = await chromium.launch({ headless: false });

  // Record a video of the entire session
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 1280, height: 720 },
    },
    colorScheme: 'dark',
  });

  const page = await context.newPage();

  // Hide scrollbars for clean video
  await page.addStyleTag({
    content: `
      ::-webkit-scrollbar { display: none !important; }
      * { scrollbar-width: none !important; }
    `
  });

  for (const scene of SCENES) {
    console.log(`📸 Capturing: ${scene.label} → ${scene.url}`);

    try {
      await page.goto(`${BASE}${scene.url}`, {
        waitUntil: 'networkidle',
        timeout: 20000,
      });
    } catch (e) {
      console.log(`  ⚠️  Timeout on ${scene.url}, continuing...`);
    }

    // Set dark theme
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    }).catch(() => {});

    // Scroll to preview area on component pages
    if (scene.url.includes('/components/') && !scene.url.includes('morphing')) {
      await page.evaluate(() => {
        const preview = document.querySelector('[data-testid="preview"], .preview-area, main section');
        if (preview) preview.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }).catch(() => {});
    }

    // Wait for animations and content
    await page.waitForTimeout(scene.wait);

    // Also take a screenshot for reference
    const screenshotPath = path.join(OUT_DIR, `${scene.label.toLowerCase().replace(/\s+/g, '-')}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`  ✅ Screenshot saved: ${screenshotPath}`);
  }

  console.log('🏁 Done capturing all scenes. Saving video...');
  await context.close();

  // Find the recorded video
  const files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.webm'));
  if (files.length > 0) {
    const videoFile = path.join(OUT_DIR, files[0]);
    const finalPath = path.join(OUT_DIR, 'weakui-launch.webm');
    fs.renameSync(videoFile, finalPath);
    console.log(`\n✨ Video saved to: ${finalPath}`);
    console.log(`📁 Screenshots in: ${OUT_DIR}`);
  }

  await browser.close();
  console.log('\n🎉 WeakUi launch video complete!');
})();
