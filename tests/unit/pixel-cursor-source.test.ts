// @vitest-environment node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { strFromU8 } from "fflate";
import ts from "typescript";
import { expect, it } from "vitest";
import { findComponent } from "../../src/lib/components";
import { collectComponentSource } from "../../src/lib/source-bundle";
import { componentRegistryItem } from "../../src/lib/component-registry";
import { APPEARANCE_VALUES } from "../../src/components/ui/appearance";

it("registers the pixel cursors and ships compiling standalone installs in every appearance", async () => {
  const examples: string[] = [];
  for (const slug of ["pixel-heart-cursor", "thermal-cursor", "fire-cursor"]) for (const appearance of APPEARANCE_VALUES) {
    const component = findComponent(slug)!; expect(component).toBeDefined();
    const root = path.resolve("out/iteration/pixel-cursors/install", slug, appearance);
    const bundle = await collectComponentSource(component, appearance);
    for (const file of [`components/ui/${slug}.tsx`, "components/ui/cursor-surface.tsx", "components/ui/pixel-cursor-field.ts", "styles/pixel-cursors.css", "Example.tsx"]) expect(bundle.files[file], file).toBeDefined();
    if (slug === "fire-cursor") expect(bundle.files["components/ui/fire-cursor-field.ts"]).toBeDefined();
    const clickAudio = bundle.files["public/audio/weakui/cursor-click.mp3"];
    expect(clickAudio?.length).toBeGreaterThan(0);
    expect(bundle.dependencies).not.toContain("next");
    expect(strFromU8(bundle.files["Example.tsx"])).toContain(`appearance="${appearance}"`);
    for (const [relative, bytes] of Object.entries(bundle.files)) {
      expect(relative).not.toMatch(/AGENTS|USER_INSTRUCTIONS|components\/library|\.impeccable|references\//);
      const destination = path.join(root, relative); await mkdir(path.dirname(destination), { recursive: true }); await writeFile(destination, bytes);
    }
    examples.push(path.join(root, "Example.tsx"));
    const item = await componentRegistryItem(component, appearance);
    const surface = item.files.find(file => file.target.endsWith("components/ui/cursor-surface.tsx"));
    expect(surface?.content.includes(`data:audio/mpeg;base64,${Buffer.from(clickAudio).toString("base64")}`)).toBe(true);
    expect(item.files.some(file => file.target.endsWith("components/ui/pixel-cursor-field.ts"))).toBe(true);
    if (slug === "fire-cursor") expect(item.files.some(file => file.target.endsWith("components/ui/fire-cursor-field.ts"))).toBe(true);
    expect(item.files.some(file => file.target.endsWith("styles/pixel-cursors.css"))).toBe(true);
    expect(item.files.map(file => file.content).join("\n")).not.toContain("components/library/");
  }
  const program = ts.createProgram(examples, { noEmit: true, strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, types: ["react", "react-dom"] });
  expect(ts.getPreEmitDiagnostics(program).map(item => ts.flattenDiagnosticMessageText(item.messageText, "\n"))).toEqual([]);
}, 90000);
