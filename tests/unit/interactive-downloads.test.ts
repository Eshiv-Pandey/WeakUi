// @vitest-environment node
import { expect, it } from "vitest";
import { components } from "../../src/lib/components";
import { componentFiles } from "../../src/lib/source-bundle";

it.each([
  ["prism-lens-carousel", [
    ...["summit", "water", "desert", "mist"].map(name => `public/photos/keepsakes/${name}.jpg`),
    ...["rose", "tide", "bloom"].map(name => `public/art/templates/${name}.webp`),
    "public/photos/keepsakes/NOTICE.md", "public/art/templates/NOTICE.md",
  ]],
  ["crumpled-paper-reveal", ["public/fonts/footer/pacifico-latin.woff2", "public/fonts/footer/OFL-pacifico.txt"]],
  ["prism-service-card", [
    ...["alloy", "glass", "petal", "flute"].map(name => `public/art/sections/prism-${name}.webp`),
    "public/art/sections/NOTICE.md",
  ]],
  ["launch-timeline", []],
] as const)("includes the standalone styles and sample assets for %s", async (slug, assets) => {
  const component = components.find(entry => entry.slug === slug)!;
  const files = await componentFiles(component, "polished");
  expect(Object.keys(files)).toEqual(expect.arrayContaining([component.file, `styles/${slug}.css`, ...assets]));
});
