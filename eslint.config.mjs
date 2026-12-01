import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["src/components/ui/creative-decals.tsx", "src/components/ui/retro-player.tsx", "src/components/ui/retro-camera.tsx", "src/components/ui/island-player.tsx", "src/components/ui/glass-player.tsx", "src/components/ui/neon-pill-player.tsx", "src/components/ui/tilt-stamp-3d.tsx", "src/components/ui/frosted-glass.tsx"], rules: { "@next/next/no-img-element": "off" } },
  globalIgnores([".next/**", ".vercel/**", ".impeccable/review/**", ".codex-tmp/**", "output/playwright/**", "out/**", "packages/stickers/dist/**", "next-env.d.ts"]),
]);
