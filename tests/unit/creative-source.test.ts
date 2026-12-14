// @vitest-environment node
import { readFile } from "node:fs/promises";
import { strFromU8 } from "fflate";
import { expect, it } from "vitest";
import { components, componentsInCollection, findComponent } from "../../src/lib/components";
import { CREATIVE_COMPONENTS } from "../../src/lib/creative-components";
import { collectComponentSource, CREATIVE_AUDIO_ASSETS } from "../../src/lib/source-bundle";
import { componentRegistryItem, registryAssetSource } from "../../src/lib/component-registry";
import { APPEARANCE_VALUES } from "../../src/components/ui/appearance";

for (const appearance of APPEARANCE_VALUES) for (const slug of ["anime-fire", "season-tree"]) it(`${slug} remains portable in ${appearance}`, async () => {
  const component = components.find((item) => item.slug === slug)!;
  expect(component).toBeDefined();
  const bundle = await collectComponentSource(component, appearance);
  expect(strFromU8(bundle.files["Example.tsx"])).toContain(`appearance="${appearance}"`);
  const registry = await componentRegistryItem(component, appearance);
  expect(registry.files.some((file) => file.content.includes(`appearance="${appearance}"`))).toBe(true);
}, 30_000);

it("shows one gradient editor and keeps the shader engine installable", () => {
  expect(new Set(components.map(({ slug }) => slug)).size).toBe(components.length);
  for (const slug of ["hindi-text", "hinglish-text"]) {
    expect(CREATIVE_COMPONENTS.some(component => component.slug === slug)).toBe(false);
    expect(findComponent(slug)).toBeUndefined();
  }
  expect(components.some(({ slug }) => slug === "shader-canvas")).toBe(false);
  expect(findComponent("shader-canvas")?.file).toBe("components/ui/shader-canvas.tsx");
  expect(components.some(({slug}) => slug === "livery-editor" || slug === "helmet-editor")).toBe(false);
  expect(componentsInCollection("pixel").filter((component) => component.collection).map(({ slug }) => slug)).toEqual([]);
  expect(componentsInCollection("retro-os").filter((component) => component.collection).map(({ slug }) => slug)).toEqual(["retro-camera", "retro-player"]);
  for (const component of CREATIVE_COMPONENTS) expect(componentsInCollection("polished").some(entry => entry.slug === component.slug)).toBe(component.slug !== "audio-orb" && (!component.collection || component.collection === "polished"));
  expect(findComponent("season-tree")?.collection).toBe("polished");
});

it("includes the cloud lookup and complete reference license in ZIP and registry sources", async () => {
  const component = findComponent("drifting-clouds")!;
  const bundle = await collectComponentSource(component, "polished");
  expect(bundle.files["components/ui/shader-canvas/clouds-noise.ts"]).toBeDefined();
  expect(bundle.files["components/ui/nature-palettes.ts"]).toBeDefined();
  const license = strFromU8(bundle.files["THIRD_PARTY_NOTICES.md"]);
  expect(license).toContain("Shader Sky"); expect(license).toContain("Permission is hereby granted");
  const registry = await componentRegistryItem(component, "polished");
  expect(registry.files.some(({ path, content }) => path.endsWith("THIRD_PARTY_NOTICES.md") && content.includes("Shader Sky"))).toBe(true);
});

it("ships expressive pets and their artwork in both installation formats for every appearance", async () => {
  const pet = findComponent("pixel-pets")!;
  for (const appearance of APPEARANCE_VALUES) {
    const bundle = await collectComponentSource(pet, appearance);
    for (const file of ["pixel-pets", "pixel-pet-art", "pocket-pet-art", "pixel-sprite"]) {
      expect(bundle.files[`components/ui/${file}.tsx`], file).toBeDefined();
    }
    expect(strFromU8(bundle.files["components/ui/pixel-pets.tsx"])).toContain("onExpressionChange");
    expect(strFromU8(bundle.files["styles/pixel-pets.css"])).toContain("pixel-pet-frame--angry");
    const registry = await componentRegistryItem(pet, appearance);
    expect(registry.files.some(file => file.path.endsWith("pixel-sprite.tsx"))).toBe(true);
    expect(registry.files.find(file => file.path.endsWith("pixel-pets.tsx"))?.content).toContain('"thinking"');
    expect(strFromU8(bundle.files["Example.tsx"])).toContain(`appearance="${appearance}"`);
  }
});
for (const component of CREATIVE_COMPONENTS) it("ships portable dependencies and a real example for " + component.name, async () => {
  const bundle = await collectComponentSource(component, component.collection ?? "polished");
  expect(strFromU8(bundle.files[component.file])).toMatch(/^"use client";/);
  expect(strFromU8(bundle.files["Example.tsx"])).toContain("<" + component.name);
  expect(bundle.files["LICENSE"]).toBeDefined();
  expect(strFromU8(bundle.files["README.md"])).toContain("Creative component");
  expect(Object.keys(bundle.files).some((name) => /USER_INSTRUCTIONS|AGENTS|reference-images|\.env/.test(name))).toBe(false);
  if (bundle.files["components/ui/creative-playlist.ts"]) {
    for (const file of CREATIVE_AUDIO_ASSETS) expect(bundle.files[file]).toBeDefined();
    expect(strFromU8(bundle.files[CREATIVE_AUDIO_ASSETS[0]].slice(0, 4))).toBe("RIFF");
    expect(strFromU8(bundle.files["public/audio/weakui/LICENSE.txt"])).toContain("CC0 1.0");
  }
}, 30_000);
for (const slug of ["custom-stamp"]) it("retains standalone image export fonts after registry installation of " + slug, async () => {
  const component = CREATIVE_COMPONENTS.find((item) => item.slug === slug)!;
  const item = await componentRegistryItem(component, component.collection ?? "polished");
  const installedSource = item.files.find(({ path }) => path.endsWith("custom-stamp.tsx"))!.content;
  expect(/["']\/fonts\/[^"']+\.woff2["']/.test(installedSource)).toBe(false);
  expect(installedSource.match(/data:font\/woff2;base64/g)?.length).toBe(1);
});
it("embeds asset values while preserving credit comments and caller-owned URLs", () => {
  const source = '// See public/audio/example.wav for credits.\nconst audio = "/audio/example.wav"; const font = \'/fonts/example.woff2\'; const custom = "/music/custom.wav";';
  const files = { "public/audio/example.wav": new Uint8Array([82, 73]), "public/fonts/example.woff2": new Uint8Array([119, 79]) };
  const result = registryAssetSource(source, files);
  expect(result).toContain("// See public/audio/example.wav for credits.");
  expect(result).toContain('const audio = "data:audio/wav;base64,Ukk="');
  expect(result).toContain('const font = "data:font/woff2;base64,d08="');
  expect(result).toContain('const custom = "/music/custom.wav"');
});
it("embeds original sample audio and carries its full CC0 legal text in player registry installs", async () => {
  const component = CREATIVE_COMPONENTS.find(({ slug }) => slug === "island-player")!, item = await componentRegistryItem(component, "polished");
  const source = item.files.find(({ path }) => path.endsWith("creative-playlist.ts"))!.content;
  expect(source.match(/data:audio\/wav;base64/g)).toHaveLength(3);
  expect(/\bsrc:\s*["']\/audio\/weakui\//.test(source)).toBe(false);
  expect(item.files.some(({ path, content }) => path.endsWith("Orange-sessions-CC0-1.0.txt") && content.includes("Public License Fallback"))).toBe(true);
  expect(await readFile("public/audio/weakui/sunroom.wav")).toHaveLength(24 * 22050 * 2 + 44);
}, 30_000);
