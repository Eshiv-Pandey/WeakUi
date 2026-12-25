#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadRegistry, type RegistryComponent } from "./registry.js";

const catalogue = await loadRegistry();
const words = (value: string) => value
  .replace(/([a-z\d])([A-Z])/g, "$1 $2")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const key = (value: string) => words(value).replaceAll(" ", "");
const identity = (item: RegistryComponent) => [item.slug, item.name, item.title].map(key);
const index = catalogue.components.map(item => ({
  item,
  names: identity(item),
  labels: words([item.slug, item.name, item.title, ...item.keywords].join(" ")),
  details: words(item.category + " " + item.description),
}));
const categories = [...new Set(catalogue.components.map(item => item.category))];
const origin = "https://weakui.vercel.app";
const install = (item: RegistryComponent) =>
  `npx shadcn@latest add "${origin}/r/${item.slug}.json?style=${item.appearance}"`;
const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });
const json = (value: unknown) => text(JSON.stringify(value));
const error = (message: string) => ({ ...text(message), isError: true });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const name = z.string().trim().min(1).max(160).describe("Component slug, display name or React export name");
const server = new McpServer({ name: "weakui", version: "0.1.0" });

server.registerTool("list_components", {
  description: "List component slugs grouped by catalogue category. Optionally filter by one category.",
  inputSchema: { category: z.string().trim().min(1).max(100).optional() }, annotations: readOnly,
}, ({ category }) => {
  const selected = category ? categories.filter(value => key(value) === key(category)) : categories;
  if (!selected.length) return error("Unknown category. Available categories: " + categories.join(", "));
  return json(Object.fromEntries(selected.map(value => [
    value, catalogue.components.filter(item => item.category === value).map(item => item.slug),
  ])));
});

server.registerTool("search_components", {
  description: "Search names, keywords, descriptions and categories. Returns up to 12 ranked matches and the total.",
  inputSchema: { query: z.string().trim().min(1).max(200) }, annotations: readOnly,
}, ({ query }) => {
  const queryWords = words(query);
  const terms = queryWords.split(" ");
  const ranked = index.map(({ item, names, labels, details }) => {
    let score = 0;
    if (queryWords && terms.every(term => labels.includes(term) || details.includes(term))) {
      score = terms.reduce((sum, term) => sum + (labels.includes(term) ? 4 : 1), 0);
      if (labels.includes(queryWords)) score += 5;
      if (names.includes(key(query))) score += 100;
    }
    return { item, score };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score || a.item.slug.localeCompare(b.item.slug));
  return json({ total: ranked.length, matches: ranked.slice(0, 12).map(({ item }) => ({
    slug: item.slug, name: item.name, category: item.category, description: item.description,
  })) });
});

function withComponent(value: string, answer: (item: RegistryComponent) => ReturnType<typeof text>) {
  const matches = index.filter(({ names }) => names.includes(key(value)));
  if (!matches.length) return error("Unknown component. Use search_components to find its catalogue slug.");
  if (matches.length > 1) return error("Use one of these slugs: " + matches.map(({ item }) => item.slug).join(", "));
  return answer(matches[0].item);
}

server.registerTool("get_component", {
  description: "Read a component's full entry source, props, dependencies and working registry example.",
  inputSchema: { name }, annotations: readOnly,
}, ({ name }) => withComponent(name, item => json({
  slug: item.slug, name: item.name, category: item.category, description: item.description,
  props: item.props, dependencies: item.dependencies, devDependencies: item.devDependencies,
  sourcePath: `weakui/${item.file}`, source: item.source,
  examplePath: `weakui/${item.example}`, usage: item.usage,
  installCommand: install(item), licenseNote: item.licenseNote,
})));

server.registerTool("get_install_command", {
  description: "Return the shadcn CLI command for installing one WeakUi component.",
  inputSchema: { name }, annotations: readOnly,
}, ({ name }) => withComponent(name, item => text(install(item))));

server.registerTool("list_themes", {
  description: "List the component appearances and supported page palettes.",
  inputSchema: {}, annotations: readOnly,
}, () => json({ appearances: catalogue.themes, palettes: ["light", "dark"], defaultPalette: "system" }));

await server.connect(new StdioServerTransport());
