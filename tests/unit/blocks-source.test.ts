// @vitest-environment node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { strFromU8, unzipSync } from "fflate";
import ts from "typescript";
import { expect, it } from "vitest";
import { blocks, blockCategories, blockSections, upcomingBlockCategories, findBlock, findBlockCategory, findInstallableBlock } from "../../src/lib/blocks";
import { blockSource, blockRegistryItem, blockZip } from "../../src/lib/block-source";
import { GET as sourceGet } from "../../src/app/api/blocks/[slug]/route";
import { GET as registryGet } from "../../src/app/r/[name]/route";

it("preserves categories and exposes only the active block examples", () => {
  expect(new Set(blocks.map(block => block.slug)).size).toBe(blocks.length);
  expect(blocks.filter(block => block.category === "Auth").map(block => block.slug)).toEqual(["studio-auth", "contrast-auth", "playful-auth"]);
  expect(blocks.filter(block => block.category === "Navbar").map(block => block.slug)).toEqual(["liquid-shader-navbar", "glass-morph-navbar", "edge-tab-navbar"]);
  expect(findBlock("signal-navbar")).toBeUndefined();
  expect(blockCategories).not.toContain("Header");
  expect(findBlockCategory("newsletter")).toBe("Newsletter");
  expect(upcomingBlockCategories).toEqual(["Newsletter", "Blog", "Careers", "File Upload", "Widgets"]);
  expect(blockSections.filter(section => upcomingBlockCategories.includes(section.category))).toEqual([]);
  expect(blockSections.filter(section => section.category === "Coming soon")).toHaveLength(1);
  expect(blocks.some(block => /Section$/.test(block.name))).toBe(false);
  for (const slug of ["auth-panel", "quiet-auth", "editorial-hero", "product-hero", "site-header", "hillside-footer", "bento-overview", "pricing-section", "testimonials", "faq", "contact", "newsletter", "journal", "team", "careers", "file-upload", "stats", "focus-widget"]) {
    expect(findBlock(slug), slug).toBeUndefined();
    expect(findInstallableBlock(slug), slug).toBeDefined();
  }
  expect(blocks.filter(block => block.category === "Not Found").map(block => block.slug)).toEqual(expect.arrayContaining(["neon-sign-404", "chai-break-404"]));
  expect(findBlock("pavilion-footer")?.category).toBe("Footer");
  for (const block of blocks) expect(blockCategories).toContain(block.category);
  for (const slug of ["../USER_INSTRUCTIONS", "%2e%2e", "auth-panel.tsx", "AUTH-PANEL"]) expect(findBlock(slug)).toBeUndefined();
});
it("extracts and typechecks every usage example with complete standalone dependencies", async () => {
  const root = path.resolve(".impeccable/review/blocks/install"), examples: string[] = [];
  for (const block of blocks) {
    const bundle = await blockSource(block);
    expect(bundle.files[block.file]).toBeDefined(); expect(Object.keys(bundle.files).some(file => file.endsWith(".css"))).toBe(true); expect(bundle.dependencies).not.toContain("next");
    if (block.slug === "liquid-shader-navbar") {
      expect(bundle.files["styles/liquid-shader-navbar.css"]).toBeDefined();
      expect(bundle.files["components/ui/creative-webgl.ts"]).toBeDefined();
      expect(bundle.files["components/ui/use-motion-activity.ts"]).toBeDefined();
      expect(bundle.files["styles/navbar-images.css"]).toBeUndefined();
    }
    else if (block.slug === "weakui-footer") {
      expect(bundle.files["styles/weakui-footer.css"]).toBeDefined();
      expect(bundle.files["components/ui/use-motion-activity.ts"]).toBeDefined();
      expect(bundle.files["styles/roots.css"]).toBeUndefined();
      expect(bundle.files["styles/library-base.css"]).toBeUndefined();
      expect(bundle.dependencies).toContain("lucide-react");
    }
    else if (block.category === "Navbar") expect(bundle.files["styles/navbar-blocks.css"]).toBeDefined();
    else if (block.slug === "maren-testimonials") {
      expect(bundle.files["styles/maren-testimonials.css"]).toBeDefined();
      expect(bundle.dependencies).toContain("lucide-react");
      expect(bundle.files["components/ui/blocks/templates/maren-portfolio.tsx"]).toBeUndefined();
      expect(bundle.files["styles/maren-portfolio.css"]).toBeUndefined();
      expect(Object.keys(bundle.files).filter(file => file.endsWith(".webp"))).toHaveLength(6);
    }
    else if (block.category === "Templates") expect(bundle.files["styles/template-site.css"]).toBeDefined();
    else if (block.file.startsWith("components/ui/blocks/") && !["landscape-footers", "playful-footers", "skyline-footer"].some(file => block.file.endsWith(`${file}.tsx`))) { expect(bundle.files["styles/blocks.css"]).toBeDefined(); expect(bundle.dependencies).toContain("lucide-react"); }
    expect(strFromU8(bundle.files["README.md"])).toContain(block.slug === "weakui-footer" ? "footer from WeakUi" : "fictional");
    expect(strFromU8(bundle.files["README.md"])).not.toContain("all five appearances");
    for (const [relative, bytes] of Object.entries(bundle.files)) {
      expect(relative).not.toMatch(/AGENTS|USER_INSTRUCTIONS|CONTRIBUTION_RULES|out\/|\.env/);
      const target = path.join(root, relative === "Example.tsx" ? `Example-${block.slug}.tsx` : relative);
      await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, bytes);
      if (relative === "Example.tsx") examples.push(target);
    }
  }
  const program = ts.createProgram(examples, { noEmit: true, strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, types: ["react", "react-dom"] });
  expect(ts.getPreEmitDiagnostics(program).map(item => ts.flattenDiagnosticMessageText(item.messageText, "\n"))).toEqual([]);
  const vite = await import("vite");
  const result = await vite.build({ root, configFile: false, logLevel: "error", esbuild: { jsx: "automatic", target: "es2020" }, css: { postcss: { plugins: [] } }, build: { write: false, minify: false, rollupOptions: { input: path.join(root, "Example-spindle-studio.tsx") } } });
  expect("output" in result && result.output.some(output => output.type === "chunk" && output.isEntry)).toBe(true);
}, 90000);
it("ships portable registry fonts and photos with notices, and truthful installation docs", async () => {
  for (const slug of ["auth-panel", "studio-auth", "contrast-auth", "spindle-studio", "maren-portfolio", "maren-testimonials"]) {
    const item = await blockRegistryItem(findInstallableBlock(slug)!);
    expect(item.type).toBe("registry:block"); expect(item.docs).toContain("Polished"); expect(item.docs).toContain("fictional"); expect(item.docs).not.toContain("all five appearances");
    const templatePhotos = findInstallableBlock(slug)?.category === "Templates" || slug === "maren-testimonials";
    const files = item.files.map(file => file.content).join("\n");
    expect(files).toContain(templatePhotos ? "data:image/webp;base64," : "data:image/jpeg;base64,");
    expect(files).not.toContain('"/art/templates/'); expect(files).toContain("data:font/woff2;base64,"); expect(files).not.toMatch(/url\(["']?\/fonts\//);
    expect(item.files.some(file => file.target.endsWith(templatePhotos ? "licenses/TEMPLATE_PHOTOGRAPHY.md" : "licenses/KEEPSAKE_PHOTOS.md"))).toBe(true);
    const zip = unzipSync(await blockZip(findInstallableBlock(slug)!)); expect(zip[templatePhotos ? "public/art/templates/NOTICE.md" : "public/photos/keepsakes/NOTICE.md"]).toBeDefined(); expect(zip["Example.tsx"]).toBeDefined();
  }
}, 30000);
it("rejects unknown and malformed routes before reading files", async () => {
  for (const slug of ["../USER_INSTRUCTIONS", "unknown", "auth-panel.tsx"]) expect((await sourceGet(new Request("http://localhost/api/blocks/x"), { params: Promise.resolve({ slug }) })).status).toBe(404);
  expect((await registryGet(new Request("http://localhost/r/block-auth-panel.json?style=pixel"), { params: Promise.resolve({ name: "block-auth-panel.json" }) })).status).toBe(400);
  expect((await registryGet(new Request("http://localhost/r/x"), { params: Promise.resolve({ name: "../USER_INSTRUCTIONS" }) })).status).toBe(404);
  expect((await sourceGet(new Request("http://localhost/api/blocks/auth-panel?format=private"), { params: Promise.resolve({ slug: "auth-panel" }) })).status).toBe(400);
});
it("bundles testimonial portraits and their notices in both portable transports", async () => {
  const entry = findBlock("infinite-testimonials")!;
  const bundle = await blockSource(entry);
  for (const name of ["avery", "jamie", "riley", "morgan"]) expect(bundle.files[`public/photos/keepsakes/review-${name}.jpg`]).toBeDefined();
  expect(bundle.files["public/photos/keepsakes/TESTIMONIAL_PHOTOS.md"]).toBeDefined();
  const registry = await blockRegistryItem(entry);
  expect(registry.files.some(file => file.target.endsWith("licenses/TESTIMONIAL_PHOTOS.md"))).toBe(true);
  const data = registry.files.find(file => file.target.endsWith("testimonial-data.ts"))!.content;
  expect(data).toContain("data:image/jpeg;base64,");
  expect(data).not.toContain("/photos/keepsakes/review-");
}, 30000);
it("ships outreach backgrounds, original team art and the contact serif font portably", async () => {
  for (const slug of ["scene-announcement", "editorial-contact", "flip-team", "character-team"]) {
    const entry = findBlock(slug)!, bundle = await blockSource(entry), item = await blockRegistryItem(entry);
    const source = item.files.map(file => file.content).join("\n");
    expect(source).toContain("data:image/"); expect(source).not.toMatch(/url\(["']?\/fonts\//);
    if (slug === "editorial-contact") { expect(bundle.files["public/fonts/film/cormorant-garamond-italic-latin.woff2"]).toBeDefined(); expect(source).toContain("Contact Editorial"); expect(item.files.some(file => file.target.endsWith("licenses/FILM_FONT_CREDITS.md"))).toBe(true); }
    if (slug.includes("team")) expect(item.files.some(file => file.target.endsWith("licenses/TESTIMONIAL_PHOTOS.md"))).toBe(true);
  }
}, 30000);

it("ships credited and replaceable navbar photos in both install formats", async () => {
  const entry = findInstallableBlock("signal-navbar")!;
  const files = unzipSync(await blockZip(entry));
  for (const name of ["signal-blue-night.webp", "navbar-neon-street.webp"]) {
    expect(files["public/art/sections/" + name]?.byteLength).toBeGreaterThan(100_000);
  }
  expect(strFromU8(files["public/art/sections/NOTICE.md"])).toContain("https://unsplash.com/license");
  expect(files["public/fonts/sections/OFL-barlowcondensed.txt"]).toBeDefined();
  const registry = await blockRegistryItem(entry);
  const photos = registry.files.find(file => file.path.endsWith("/navbar-images.css"))!.content;
  expect(photos.match(/data:image\/webp;base64,/g)).toHaveLength(2);
  expect(photos.includes('/art/sections/')).toBe(false);
  const credit = registry.files.find(file => file.path.endsWith("/SECTION_ARTWORK.md"))!.content;
  expect(credit).toContain("cheng feng");
  expect(credit).toContain("Harrisun S");
});
