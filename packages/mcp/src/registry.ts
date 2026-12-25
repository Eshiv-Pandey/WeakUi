import { readFile } from "node:fs/promises";
import { z } from "zod";

const prop = z.object({
  name: z.string(), type: z.string(), defaultValue: z.string(), description: z.string(),
});
const component = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string(), title: z.string(), category: z.string(), description: z.string(),
  keywords: z.array(z.string()), props: z.array(prop),
  dependencies: z.array(z.string()), devDependencies: z.array(z.string()), appearance: z.string(),
  file: z.string(), source: z.string().min(1), example: z.string(), usage: z.string().min(1),
  licenseNote: z.string().optional(),
});
const registry = z.object({
  format: z.literal(1),
  themes: z.array(z.object({ value: z.string(), label: z.string(), description: z.string() })),
  components: z.array(component).min(1),
});
export type Registry = z.infer<typeof registry>;
export type RegistryComponent = z.infer<typeof component>;

export async function loadRegistry(): Promise<Registry> {
  const text = await readFile(new URL("../registry.json", import.meta.url), "utf8");
  return registry.parse(JSON.parse(text));
}
