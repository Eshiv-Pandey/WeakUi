// @vitest-environment node
import { strFromU8 } from "fflate";
import { expect, it } from "vitest";
import { AI_COMPONENTS } from "../../src/lib/ai-components";
import { findComponent } from "../../src/lib/components";
import { AI_DEMO_SLUGS } from "../../src/lib/demo-groups";
import { collectComponentSource } from "../../src/lib/source-bundle";
import { componentRegistryItem } from "../../src/lib/component-registry";

it("offers the thirteen AI roles while preserving ThinkingIndicator and AgentMap", () => {
  expect(AI_COMPONENTS.map(item => item.slug)).toEqual([...AI_DEMO_SLUGS]);
  expect(AI_COMPONENTS).toHaveLength(13);
  for (const item of AI_COMPONENTS) expect(findComponent(item.slug)?.category).toBe("AI & chat");
  expect(findComponent("thinking-indicator")?.name).toBe("ThinkingIndicator");
  expect(findComponent("agent-map")?.category).toBe("AI & chat");
  for (const slug of ["chat-message", "prompt-input", "agent-status", "model-picker", "markdown"]) expect(findComponent(slug)).toBeUndefined();
});

for (const item of AI_COMPONENTS) it(`${item.name} ships complete portable source and an example`, async () => {
  const bundle = await collectComponentSource(item, "polished");
  expect(bundle.files[item.file]).toBeDefined();
  expect(strFromU8(bundle.files["Example.tsx"])).toContain(`<${item.name}`);
  expect(strFromU8(bundle.files["Example.tsx"])).toContain('appearance="polished"');
  expect(bundle.files["LICENSE"]).toBeDefined();
  expect(Object.keys(bundle.files).some(file => /USER_INSTRUCTIONS|AGENTS|\.env|\.codex/.test(file))).toBe(false);
  if (["streaming-message", "ai-chat"].includes(item.slug)) {
    expect(bundle.files["components/ui/markdown.tsx"]).toBeDefined();
    expect(bundle.dependencies).toContain("react-markdown");
    expect(bundle.dependencies).toContain("remark-gfm");
    expect(bundle.files["styles/markdown.css"]).toBeDefined();
  }
  const registry = await componentRegistryItem(item, "polished");
  expect(registry.files.some(file => file.path.endsWith(item.file))).toBe(true);
  expect(registry.files.some(file => file.path.endsWith(".css"))).toBe(true);
}, 30_000);
