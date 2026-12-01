// @vitest-environment node
import { expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { components, findComponent } from "../../src/lib/components";
import { findComponentSource } from "../../src/lib/component-source-definition";
import { componentRegistryItem } from "../../src/lib/component-registry";
import { componentZip } from "../../src/lib/source-bundle";

it("shows DitherFlow once in discovery while saved component links resolve to it", () => {
  expect(findComponent("dither-cta")).toBe(findComponent("dither-flow"));
  expect(components.filter(component => ["dither-cta", "dither-flow"].includes(component.slug)).map(component => component.name)).toEqual(["DitherFlow"]);
  expect(findComponentSource("not-a-component")).toBeUndefined();
});

it("keeps DitherCta heading and link composition in saved registry and ZIP installation URLs", async () => {
  const legacy = findComponentSource("dither-cta")!;
  const files = unzipSync(await componentZip(legacy, "polished"));
  const wrapper = strFromU8(files["components/ui/dither-cta.tsx"]);
  expect(wrapper).toContain("export function DitherCta(");
  expect(wrapper).toContain("<Heading>{title}</Heading>");
  expect(wrapper).toContain("href={primaryHref}");
  expect(wrapper).toContain("<DitherFlow");
  for (const path of ["components/ui/dither-flow.tsx", "styles/dither-flow.css", "styles/dither-cta.css"]) expect(files[path], path).toBeDefined();
  expect(strFromU8(files["Example.tsx"])).toContain("<DitherCta");
  const registry = await componentRegistryItem(legacy, "polished");
  expect(registry.name).toBe("weakui-dither-cta");
  expect(registry.meta.source).toBe("weakui/components/ui/dither-cta.tsx");
  expect(registry.files.find(file => file.path === "weakui/examples/dither-cta.tsx")?.content).toContain('from "../components/ui/dither-cta"');
});

it("installs the background API without pulling in compatibility CTA content", async () => {
  const background = findComponentSource("dither-flow")!;
  const files = unzipSync(await componentZip(background, "polished"));
  expect(files["components/ui/dither-flow.tsx"]).toBeDefined();
  expect(files["components/ui/dither-cta.tsx"]).toBeUndefined();
  expect(files["styles/dither-cta.css"]).toBeUndefined();
  expect(strFromU8(files["Example.tsx"])).toContain("<DitherFlow");
  const registry = await componentRegistryItem(background, "polished");
  expect(registry.name).toBe("weakui-dither-flow");
  expect(registry.meta.source).toBe("weakui/components/ui/dither-flow.tsx");
});
