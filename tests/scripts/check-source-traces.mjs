import assert from "node:assert/strict";
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const buildId = (await readFile(".next/BUILD_ID", "utf8")).trim();
const requested = process.argv[process.argv.indexOf("--build-id") + 1];
assert(process.argv.includes("--build-id") && requested === buildId, "Pass the current verified launch build ID");
const routes = [".next/server/app/api/components/[slug]/route.js.nft.json", ".next/server/app/api/blocks/[slug]/route.js.nft.json", ".next/server/app/r/[name]/route.js.nft.json"];
const reports = [];
for (const route of routes) {
  const trace = JSON.parse(await readFile(route, "utf8"));
  const files = trace.files.map((file) => path.relative(root, path.resolve(path.dirname(route), file)).replaceAll("\\", "/"));
  const entry = await readFile(route.replace(/\.nft\.json$/, ""), "utf8");
  const runtimeChunks = [
    ...[...entry.matchAll(/"(server\/chunks\/[^"\r\n]+)"/g)].map((match) => `.next/${match[1]}`),
    ...[...entry.matchAll(/require\("((?:\.\.\/)+(?:webpack-runtime\.js|chunks\/[^"\r\n]+\.js))"\)/g)].map((match) => path.relative(root, path.resolve(path.dirname(route), match[1])).replaceAll("\\", "/")),
  ];
  assert(runtimeChunks.length > 0, `${route} has no parsed runtime chunk references`);
  for (const chunk of runtimeChunks) assert(files.includes(chunk), `${route} omits required runtime chunk ${chunk}`);
  // NFT records a local dependency junction itself alongside its package files.
  const dependencyLink = files.includes("node_modules") && (await lstat("node_modules")).isSymbolicLink();
  const source = files.filter((file) => !(dependencyLink && file === "node_modules") && !file.startsWith("node_modules/") && !file.startsWith(".next/"));
  assert(!source.some((file) => /^(?:out\/|references\/|\.git\/|\.env)/.test(file)), "Private or verification files must not enter route traces");
  const unexpected = source.filter((file) => !/^(?:components\/ui\/|lib\/avatar\/|styles\/|public\/fonts\/|public\/art\/(?:footer|sections)\/|public\/audio\/weakui\/|public\/photos\/keepsakes\/)/.test(file) && !["lib/utils.ts", "LICENSE", "THIRD_PARTY_NOTICES.md", "package.json", "public/portfolio/NOTICE.md", "public/portfolio/truck-art.webp"].includes(file));
  assert.equal(unexpected.length, 0, `Unexpected source files in ${route}: ${unexpected.join(", ")}`);
  for (const required of ["components/ui/emberling.tsx", "components/ui/season-tree.tsx", "components/ui/styled-text.tsx", "components/ui/flowing-grass.tsx", "components/ui/drifting-clouds.tsx", "components/ui/shader-canvas/grass.ts", "components/ui/shader-canvas/grass-renderer.ts", "components/ui/shader-canvas/clouds.ts", "components/ui/shader-canvas/clouds-field.ts", "lib/utils.ts", "styles/launch-forms.css", "public/fonts/geist-latin.woff2", "public/fonts/desi/yatra-one.woff2", "public/audio/weakui/sunroom.wav", "public/audio/weakui/CC0-1.0.txt", "LICENSE", "THIRD_PARTY_NOTICES.md"]) assert(source.includes(required), `${route} lacks ${required}`);
  reports.push({ route, tracedFiles: files.length, publicSourceFiles: source.length, runtimeChunks, source });
  for (const required of ["components/ui/audio-orb.tsx", "components/ui/shader-canvas/audio-orb.ts", "components/ui/vinyl-player.tsx", "components/ui/wave-player.tsx", "public/photos/keepsakes/coast.jpg", "public/photos/keepsakes/night.jpg", "components/ui/human-avatar.tsx", "components/ui/liquid-metal.tsx", "components/ui/shader-canvas/liquid-metal.ts", "components/ui/fluid-color-picker.tsx", "public/photos/keepsakes/summit.jpg", "public/photos/keepsakes/NOTICE.md"]) assert(source.includes(required), `${route} lacks ${required}`);
  for (const required of ["components/ui/use-pointer-gaze.ts", "public/portfolio/truck-art.webp", "public/portfolio/NOTICE.md", "components/ui/github-graph.tsx", "components/ui/github-graph-data.ts", "styles/github-graph.css", "components/ui/adaptive-input.tsx", "components/ui/adaptive/parser.ts", "components/ui/adaptive/math.ts", "components/ui/adaptive/types.ts", "styles/adaptive-cards.css", ...["event", "reminder", "checklist", "focus-timer", "color", "bill-split", "unit-converter", "calculator", "poll", "bookmark", "note"].map(name => `components/ui/${name}-card.tsx`)]) assert(source.includes(required), `${route} lacks ${required}`);
}
const report = { buildId, routes: reports };
await mkdir("out/iteration", { recursive: true });
await writeFile("out/iteration/launch-traces.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ buildId, routes: reports.map(({ route, tracedFiles, publicSourceFiles }) => ({ route, tracedFiles, publicSourceFiles })) }, null, 2));
