import { lstat, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { zipSync, strToU8 } from "fflate";
import { componentUsage, type ComponentDefinition } from "./components";
import type { Appearance } from "../components/ui/appearance";
import { externalPackage, relativeSourceImport, rewriteSourceImports, sourceAlias, sourceImports, type SourceImport } from "./source-imports";
import { FOOTER_ASSETS } from "./footer-assets";
import { NAVBAR_ART_ASSETS, PRISM_ART_ASSETS, SECTION_ASSETS, SECTION_ART_ASSETS } from "./section-assets";
import { sourceTransport } from "./source-transport-cache";

const MONO_VARIABLE = "public/fonts/portfolio/geist-mono-variable.woff2";
const NOTICE_SOURCE = "docs/THIRD_PARTY_NOTICES.md";

export type ComponentSourceBundle = { files: Record<string, Uint8Array>; dependencies: string[]; devDependencies: string[] };
export const BUNDLED_FONTS = ["geist-latin.woff2", "pixelify-sans-latin.woff2", "OFL-Geist.txt", "OFL-PixelifySans.txt"] as const;
export const CREATIVE_FONT_ASSETS = ["public/fonts/desi/yatra-one.woff2", "public/fonts/desi/OFL-yatra-one.txt", "public/fonts/desi/README.md"] as const;
export const FILM_FONT_ASSETS = ["public/fonts/film/cormorant-garamond-italic-latin.woff2", "public/fonts/film/OFL-cormorant-garamond.txt", "public/fonts/film/NOTICE.md"] as const;
export const PORTFOLIO_ASSETS = ["public/portfolio/truck-art.webp", "public/portfolio/NOTICE.md", "public/fonts/portfolio/doto.woff2", "public/fonts/portfolio/geist-mono.woff2", "public/fonts/portfolio/noto-devanagari.woff2", "public/fonts/portfolio/OFL-doto.txt", "public/fonts/portfolio/OFL-geist-mono.txt", "public/fonts/portfolio/OFL-noto-devanagari.txt"] as const;
export const CREATIVE_AUDIO_ASSETS = ["public/audio/weakui/sunroom.wav", "public/audio/weakui/blue-hour.wav", "public/audio/weakui/pocket-garden.wav", "public/audio/weakui/LICENSE.txt", "public/audio/weakui/CC0-1.0.txt"] as const;
const CURSOR_CLICK_ASSET = "public/audio/weakui/cursor-click.mp3";
export const KEEPSAKE_PHOTO_ASSETS = ["summit.jpg", "road.jpg", "lake.jpg", "water.jpg", "forest.jpg", "mist.jpg", "coast.jpg", "city.jpg", "desert.jpg", "flowers.jpg", "ocean.jpg", "night.jpg", "NOTICE.md"].map((name) => `public/photos/keepsakes/${name}`);
export const TESTIMONIAL_PHOTO_ASSETS = ["review-avery.jpg", "review-jamie.jpg", "review-riley.jpg", "review-morgan.jpg", "TESTIMONIAL_PHOTOS.md"].map(name => `public/photos/keepsakes/${name}`);

function allowedSource(relative: string): boolean {
  return /^(?:components\/ui\/|lib\/avatar\/).+\.tsx?$/.test(relative)
    || /^styles\/.+\.(?:css|css\.d\.ts)$/.test(relative)
    || relative === "lib/utils.ts"
    || /^public\/art\/templates\/(?:[a-z-]+\.webp|NOTICE\.md)$/.test(relative)
    || relative === MONO_VARIABLE
    || relative === CURSOR_CLICK_ASSET
    || BUNDLED_FONTS.some((name) => relative === `public/fonts/${name}`)
    || [...CREATIVE_FONT_ASSETS, ...FILM_FONT_ASSETS, ...CREATIVE_AUDIO_ASSETS, ...KEEPSAKE_PHOTO_ASSETS, ...TESTIMONIAL_PHOTO_ASSETS, ...PORTFOLIO_ASSETS, ...FOOTER_ASSETS, ...SECTION_ASSETS, ...SECTION_ART_ASSETS, ...NAVBAR_ART_ASSETS, ...PRISM_ART_ASSETS].some((name) => relative === name)
    || relative === "LICENSE" || relative === NOTICE_SOURCE;
}

function sourceScope(relative: string): string {
  if (relative.startsWith("components/ui/")) return "components/ui";
  if (relative.startsWith("lib/avatar/")) return "lib/avatar";
  if (relative.startsWith("styles/")) return "styles";
  if (relative.startsWith("public/fonts/")) return "public/fonts";
  if (relative.startsWith("public/audio/")) return "public/audio";
  if (relative.startsWith("public/portfolio/")) return "public/portfolio";
  if (relative.startsWith("public/art/footer/")) return "public/art/footer";
  if (relative.startsWith("public/art/templates/")) return "public/art/templates";
  if (relative.startsWith("public/art/sections/")) return "public/art/sections";
  if (relative.startsWith("public/photos/keepsakes/")) return "public/photos/keepsakes";
  return relative;
}

/** Follow only local imports from a trusted registry entry; request paths are never read. */
export async function collectComponentSource(component: ComponentDefinition, appearance: Appearance): Promise<ComponentSourceBundle> {
  const root = process.cwd(), licensePath = path.join(root, "LICENSE");
  // A regular, required public file anchors the canonical root without
  // allowing a LICENSE symlink or junction to redirect the containment check.
  if (!(await lstat(licensePath)).isFile()) throw new Error("Source LICENSE must be a regular file");
  const realRoot = path.dirname(await realpath(licensePath));
  const files: Record<string, Uint8Array> = {}; const external = new Set<string>();
  async function includeDependency(relative: string): Promise<string> {
    const normalized = path.posix.normalize(relative.replaceAll("\\", "/"));
    if (/\.(tsx?|css)$/.test(normalized)) {
      await include(normalized);
      if (normalized.endsWith(".module.css") && normalized.startsWith("styles/portfolio-")) await include(normalized + ".d.ts");
      return normalized;
    }
    // A directory entry such as lib/avatar resolves to index.ts. Never probe
    // lib/avatar.ts outside that directory while looking for its entry point.
    const candidates = [".tsx", ".ts", "/index.ts", "/index.tsx"].map((extension) => normalized + extension).filter(allowedSource);
    if (!candidates.length) throw new Error("Source dependency outside component folders");
    for (const candidate of candidates) {
      try { await include(candidate); return candidate; }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    }
    throw new Error(`Unresolved source dependency: ${relative}`);
  }
  async function includeImports(text: string, from: string): Promise<string> {
    const replacements: (SourceImport & { replacement: string })[] = [];
    for (const item of sourceImports(text, from)) {
      const target = item.value;
      if (target.includes("\\") || target.includes("\0")) throw new Error("Unsupported escaped source import");
      const alias = sourceAlias(target);
      if (alias) {
        const resolved = await includeDependency(alias);
        replacements.push({ ...item, replacement: relativeSourceImport(from, resolved) });
      } else if (target.startsWith(".")) await includeDependency(path.posix.join(path.posix.dirname(from), target));
      else if (from.endsWith(".css") && /^(?:https?:|data:)/.test(target)) continue;
      else { const dependency = externalPackage(target); if (dependency) external.add(dependency); }
    }
    return rewriteSourceImports(text, replacements);
  }
  async function include(relative: string): Promise<void> {
    const normalized = path.posix.normalize(relative.replaceAll("\\", "/"));
    if (!allowedSource(normalized)) throw new Error("Source dependency outside component folders");
    const bundlePath = normalized === NOTICE_SOURCE ? "THIRD_PARTY_NOTICES.md" : normalized;
    if (files[bundlePath]) return;
    // A symlink/junction cannot turn an approved source path into a private read.
    const actual = normalized.startsWith("components/ui/")
      ? await realpath(path.join(root, "src/components/ui", normalized.slice("components/ui/".length)))
      : normalized.startsWith("lib/avatar/")
        ? await realpath(path.join(root, "src/lib/avatar", normalized.slice("lib/avatar/".length)))
        : normalized === "lib/utils.ts"
          ? await realpath(path.join(root, "src/lib/utils.ts"))
          : normalized.startsWith("styles/")
            ? await realpath(path.join(root, "src/styles", normalized.slice("styles/".length)))
            : normalized.startsWith("public/fonts/")
              ? await realpath(path.join(root, "public/fonts", normalized.slice("public/fonts/".length)))
              : normalized.startsWith("public/audio/")
                ? await realpath(path.join(root, "public/audio", normalized.slice("public/audio/".length)))
              : normalized.startsWith("public/portfolio/")
                ? await realpath(path.join(root, "public/portfolio", normalized.slice("public/portfolio/".length)))
              : normalized.startsWith("public/art/footer/")
                ? await realpath(path.join(root, "public/art/footer", normalized.slice("public/art/footer/".length)))
              : normalized.startsWith("public/art/templates/")
                ? await realpath(path.join(root, "public/art/templates", normalized.slice("public/art/templates/".length)))
              : normalized.startsWith("public/art/sections/")
                ? await realpath(path.join(root, "public/art/sections", normalized.slice("public/art/sections/".length)))
              : normalized.startsWith("public/photos/keepsakes/")
                ? await realpath(path.join(root, "public/photos/keepsakes", normalized.slice("public/photos/keepsakes/".length)))
              : normalized === NOTICE_SOURCE
                ? await realpath(path.join(root, NOTICE_SOURCE))
                : await realpath(path.join(root, "LICENSE"));
    const scope = sourceScope(normalized);
    const repositoryScope = /^(?:components|lib|styles)(?:\/|$)/.test(scope) ? "src/" + scope : scope;
    // This containment calculation does not read files. Explicit tracing
    // includes retain the public folders without inferring a whole-root scan.
    const within = path.relative(path.join(/* turbopackIgnore: true */ realRoot, repositoryScope), actual);
    if (within === ".." || within.startsWith(`..${path.sep}`) || path.isAbsolute(within)
      || scope === normalized && within !== "") throw new Error("Source dependency outside component folders");
    // Keep each read statically scoped so production tracing includes only the
    // downloadable source folders, never private root files or build artifacts.
    const data = normalized.startsWith("components/ui/")
      ? await readFile(path.join(root, "src/components/ui", normalized.slice("components/ui/".length)))
      : normalized.startsWith("lib/avatar/")
        ? await readFile(path.join(root, "src/lib/avatar", normalized.slice("lib/avatar/".length)))
        : normalized === "lib/utils.ts"
          ? await readFile(path.join(root, "src/lib/utils.ts"))
          : normalized.startsWith("styles/")
            ? await readFile(path.join(root, "src/styles", normalized.slice("styles/".length)))
            : normalized.startsWith("public/fonts/")
              ? await readFile(path.join(root, "public/fonts", normalized.slice("public/fonts/".length)))
            : normalized.startsWith("public/audio/")
              ? await readFile(path.join(root, "public/audio", normalized.slice("public/audio/".length)))
              : normalized.startsWith("public/portfolio/")
              ? await readFile(path.join(root, "public/portfolio", normalized.slice("public/portfolio/".length)))
            : normalized.startsWith("public/art/footer/")
                ? await readFile(path.join(root, "public/art/footer", normalized.slice("public/art/footer/".length)))
            : normalized.startsWith("public/art/templates/")
                ? await readFile(path.join(root, "public/art/templates", normalized.slice("public/art/templates/".length)))
            : normalized.startsWith("public/art/sections/")
                ? await readFile(path.join(root, "public/art/sections", normalized.slice("public/art/sections/".length)))
            : normalized.startsWith("public/photos/keepsakes/")
                ? await readFile(path.join(root, "public/photos/keepsakes", normalized.slice("public/photos/keepsakes/".length)))
              : normalized === NOTICE_SOURCE
                ? await readFile(path.join(root, NOTICE_SOURCE))
                : await readFile(path.join(root, "LICENSE"));
    files[bundlePath] = new Uint8Array(data);
    if (!/\.(tsx?|css)$/.test(normalized)) return;
    if (normalized.endsWith(".css")) for (const match of data.toString("utf8").matchAll(/url\(["']?(\/fonts\/[^"')?]+)["']?\)/g)) {
      const asset = "public" + match[1];
      if (allowedSource(asset)) await include(asset);
    }
    files[normalized] = strToU8(await includeImports(data.toString("utf8"), normalized));
  }
  let example = componentUsage(component, appearance);
  await include(component.file);
  example = await includeImports(example, "Example.tsx");
  const isAvatarBundle = ["avatar", "avatar-group", "avatar-editor"].includes(component.slug);
  if (isAvatarBundle) {
    await include("lib/avatar/index.ts");
    await include("lib/avatar/png.ts");
  }
  for (const font of BUNDLED_FONTS) await include("public/fonts/" + font);
  // Include only the local photographs referenced by the selected modules.
  for (const [file, bytes] of Object.entries(files)) {
    if (!file.startsWith("components/ui/blocks/templates/") && file !== "components/ui/prism-lens-carousel.tsx") continue;
    for (const match of Buffer.from(bytes).toString("utf8").matchAll(/"(\/(art\/templates|photos\/keepsakes)\/[a-z-]+\.(?:webp|jpg))"/g)) {
      await include("public" + match[1]);
      await include("public/" + match[2] + "/NOTICE.md");
    }
  }
  if (files["components/ui/prism-service-card.tsx"]) for (const asset of PRISM_ART_ASSETS) await include(asset);
  if (files["styles/crumpled-paper-reveal.css"]) await include("public/fonts/footer/OFL-pacifico.txt");
  if (files[MONO_VARIABLE]) await include("public/fonts/portfolio/OFL-geist-mono.txt");
  if (files["styles/chai-break-404.css"]) for (const asset of CREATIVE_FONT_ASSETS) await include(asset);
  if (files["styles/endless-film.css"]) for (const asset of FILM_FONT_ASSETS) await include(asset);
  if (files["styles/moss-text.css"]) await include("public/fonts/footer/OFL-cormorant-garamond.txt");
  if (files["styles/contact-variants.css"]) for (const asset of FILM_FONT_ASSETS) await include(asset);
  if (files["components/ui/creative-playlist.ts"]) for (const asset of CREATIVE_AUDIO_ASSETS) await include(asset);
  if (files["components/ui/cursor-surface.tsx"]) await include(CURSOR_CLICK_ASSET);
  if (files["components/ui/keepsake-photos.ts"]) for (const asset of KEEPSAKE_PHOTO_ASSETS) await include(asset);
  if (files["components/ui/blocks/testimonial-data.ts"]) for (const asset of TESTIMONIAL_PHOTO_ASSETS) await include(asset);
  if (files["styles/portfolio.css"]) for (const asset of PORTFOLIO_ASSETS) await include(asset);
  if (files["styles/landscape-footers.css"] || files["styles/playful-footers.css"]) for (const asset of FOOTER_ASSETS) await include(asset);
  if (files["styles/section-materials.css"]) for (const asset of [...SECTION_ASSETS, ...FOOTER_ASSETS]) await include(asset);
  if (files["styles/hero-variants.css"]) for (const asset of SECTION_ART_ASSETS) await include(asset);
  if (files["styles/navbar-images.css"]) for (const asset of [...NAVBAR_ART_ASSETS, "public/fonts/sections/OFL-barlowcondensed.txt"]) await include(asset);
  if (files["styles/landscape-footers.css"]) for (const asset of FILM_FONT_ASSETS) await include(asset);
  files["Example.tsx"] = strToU8(example);
  await include("LICENSE");
  const attributedComponents = [files["components/ui/anime-fire-shader.ts"] && "Shader Anime Fire", files["components/ui/shader-canvas/clouds-field.ts"] && "Shader Sky", files["components/ui/github-graph.tsx"] && "Unlumen UI GitHub Graph", files["components/ui/shader-canvas/audio-orb.ts"] && "Live Orb"].filter(Boolean);
  if (attributedComponents.length || files["styles/gamer-boy.css"] || component.licenseNote) await include(NOTICE_SOURCE);
  const dependencies = [...external].sort();
  const devDependencies = external.has("three") ? ["@types/three"] : [];
  const avatarReadme = isAvatarBundle ? `## Avatar seeds, saved configs, and exports

Pass a stable user identifier as \`seed\`. The same seed generates the same avatar without uploads, network calls, or stored images. A supplied \`config\` takes priority over the seed.

\`\`\`tsx
import { Avatar } from "./components/ui/avatar";
import { generateAvatarConfig, normalizeAvatarConfig, avatarToSvgString, avatarToDataUrl } from "./lib/avatar";

const config = generateAvatarConfig("user-42");
const savedConfig = JSON.stringify(config);
const restoredConfig = normalizeAvatarConfig(JSON.parse(savedConfig));
const svg = avatarToSvgString(restoredConfig, 256, { appearance: "${appearance}" });
const dataUrl = avatarToDataUrl(restoredConfig, 256, { appearance: "${appearance}" });

export default function Profile() {
  return <Avatar config={restoredConfig} size="lg" appearance="${appearance}" />;
}
\`\`\`

AvatarEditor is controlled: keep its value in your application and save the emitted AvatarConfig JSON when customization should persist. Restore saved JSON with normalizeAvatarConfig before passing it as config. Reset uses the editor's seed.

Avatar and AvatarGroup support synchronous React Server Components without a client directive. SVG string and data URL helpers also work on the server. AvatarEditor requires a client component because it handles interactions.

For optional PNG downloads, import \`avatarToPng\` from \`./lib/avatar/png\` and call \`await avatarToPng(config, 256, { appearance: "${appearance}" })\` in a browser event handler. It returns an image/png Blob. This helper stays separate from the server-safe avatar entry point.

Components assign unique SVG definition IDs automatically. If you insert several exported SVG strings inline in one document, pass a different \`id\` option to each export. Pixel appearance uses stepped corners; the other appearances keep the configured shape.

` : "";
  const styleGuidance = 'Choose appearance="polished", "pixel", "neobrutalism", "retro-os", or "terminal". Apply the choice to child controls too. Use artwork props to customize colors and details.';
  files["README.md"] = strToU8(`# ${component.name} from WeakUi\n\nA React 19 + TypeScript source component. Appearance: ${appearance}.\n\n## Setup\n\n1. Start with a React 19 + React DOM app using Next.js or Vite.\n2. Install the external dependencies used by this example:\n\n\`\`\`sh\nnpm install ${[...external].sort().join(" ") || "react react-dom"}\n\`\`\`\n\n3. Copy components/, styles/, and any included lib/ folder beside Example.tsx (at the root or under src/).\n4. Merge public/fonts/ into your public assets. Fonts resolve from /fonts/.\n5. Import and render Example in your app. CSS imports are included in the components. No Tailwind setup is required.\n\nFor light/dark palettes, set data-theme="light" or data-theme="dark" on the HTML element. This also themes portalled menus and dialogs. Without a choice, styles follow the system palette.\n\n${styleGuidance} Override tokens in styles/tokens.css to customize your colours. For a deployment base path, adjust the font URLs in styles/library-base.css.\n\n${avatarReadme}## Keyboard\n\n${component.keyboard}\n\n## License\n\nWeakUi's contributions are licensed under MIT. Keep LICENSE with redistributed source.${component.licenseNote ? ` ${component.licenseNote} See THIRD_PARTY_NOTICES.md.` : ""} Bundled fonts have their own OFL license notices under public/fonts/.\n`);
  const extraNotes = [
    "## Portable imports\n\nApproved project aliases are converted to relative imports in this download. Keep the components/, styles/, and lib/ folder relationship intact; no @ alias is required.\n",
    devDependencies.length ? `## Type dependencies\n\nInstall the additional TypeScript declarations used by this component:\n\n\`\`\`sh\nnpm install --save-dev ${devDependencies.join(" ")}\n\`\`\`\n` : "",
    external.has("react-markdown") || external.has("remark-gfm") ? `## Markdown dependencies\n\n${dependencies.filter((name) => name === "react-markdown" || name === "remark-gfm").map((name) => `\`${name}\``).join(" and ")} are external packages included in the install command above. React itself does not provide these modules.\n` : "",
    attributedComponents.length ? `## Third-party attribution\n\nThis bundle includes ${attributedComponents.join(" and ")}. Keep THIRD_PARTY_NOTICES.md, including its attribution and complete MIT permission notice, with redistributed source.\n` : "",
  ].filter(Boolean).join("\n");
  files["README.md"] = strToU8(Buffer.from(files["README.md"]).toString("utf8") + "\n" + extraNotes);
  if (files["components/ui/adaptive/types.ts"]) {
    const propDocs = component.props.map(prop => `### ${prop.name}\n\nType: \`${prop.type}\`. Default: ${prop.defaultValue}.\n\n${prop.description}`).join("\n\n");
    files["README.md"] = strToU8(Buffer.from(files["README.md"]).toString("utf8") + "\n## Adaptive component\n\n" + (component.notes ?? []).join("\n\n") + "\n\n## Typed props\n\n" + propDocs + "\n\nImport data types from ./components/ui/adaptive/types. Keep callback props inside a client component in Next.js. No API service is needed for the offline parser.\n");
  } else if (component.notes?.length) files["README.md"] = strToU8(Buffer.from(files["README.md"]).toString("utf8") + "\n## Creative component\n\nChoose any of the five UI styles. Use artwork controls to customize colors and details. Theme follows live HTML dark/light classes, data-theme, then the system preference.\n\n" + (component.notes ?? []).join("\n\n") + "\n\nMerge the included public/ folder into your public assets, including any font files and original sample audio. Retain all included license and credit files.\n");
  if (files["components/ui/keepsake-photos.ts"]) files["README.md"] = strToU8(Buffer.from(files["README.md"]).toString("utf8") + "\n## Demonstration photographs\n\nCopy public/photos/keepsakes/ into your public directory. The twelve small landscape images are demonstration content under the Unsplash license. Keep their NOTICE.md with redistributed samples. Supply your own photos/items for production content.\n");
  if (files["styles/portfolio.css"]) files["README.md"] = strToU8(Buffer.from(files["README.md"]).toString("utf8") + "\n## Portfolio assets\n\nCopy public/portfolio/ and public/fonts/portfolio/ into your app public directory. Keep the image credit and all OFL font notices. Registry installation embeds the images and fonts as data URLs. Avatar URLs remain configurable. The banner needs a positioned parent with the same explicit height. Full-bleed footer behavior is opt-in through fullBleed and --portfolio-page-inset. No Tailwind configuration is required.\n");
  return { files, dependencies, devDependencies };
}
export async function componentFiles(component: ComponentDefinition, appearance: Appearance) { return (await collectComponentSource(component, appearance)).files; }
export async function componentZip(component: ComponentDefinition, appearance: Appearance) {
  return sourceTransport(`zip:${process.cwd()}:${component.slug}:${appearance}`, async () => zipSync(await componentFiles(component, appearance), { level: 6 }));
}
