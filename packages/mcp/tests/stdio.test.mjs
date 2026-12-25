import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("a client in another directory can discover and inspect the catalogue over stdio", async t => {
  const snapshot = JSON.parse(await readFile(new URL("../registry.json", import.meta.url), "utf8"));
  const client = new Client({ name: "weakui-smoke", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("../dist/server.js", import.meta.url))],
    cwd: tmpdir(),
  });
  t.after(() => client.close());
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), [
    "get_component", "get_install_command", "list_components", "list_themes", "search_components",
  ]);
  for (const tool of tools) assert.equal(tool.annotations?.readOnlyHint, true);

  async function call(name, args = {}) {
    const result = await client.callTool({ name, arguments: args });
    assert.ok(!result.isError, result.content[0]?.text);
    assert.equal(result.content.length, 1);
    assert.equal(result.content[0].type, "text");
    return result.content[0].text;
  }
  const all = JSON.parse(await call("list_components"));
  assert.deepEqual(Object.values(all).flat().sort(), snapshot.components.map(item => item.slug).sort());
  const category = JSON.parse(await call("list_components", { category: "avatars & CHARACTERS" }));
  assert.deepEqual(category, { "Avatars & characters": all["Avatars & characters"] });

  const match = JSON.parse(await call("search_components", { query: "Pixel Pets" }));
  assert.equal(match.matches[0].slug, "pixel-pets");
  assert.ok(match.matches.every(item => !("source" in item) && !("props" in item) && !("usage" in item)));
  assert.deepEqual(JSON.parse(await call("search_components", { query: "absent-component-52940" })), { total: 0, matches: [] });
  const record = JSON.parse(await call("get_component", { name: "Endless Film" }));
  assert.equal(record.name, "EndlessFilm");
  assert.ok(record.dependencies.includes("three"));
  assert.ok(record.devDependencies.includes("@types/three"));
  assert.ok(record.props.every(prop => prop.name && prop.type));
  assert.ok(record.usage.includes('from "../components/ui/endless-film"'));
  assert.equal(record.source, snapshot.components.find(item => item.slug === "endless-film").source);
  assert.match(record.source, /export function EndlessFilm\(/);
  assert.equal(record.installCommand, await call("get_install_command", { name: record.name }));
  const retro = snapshot.components.find(item => item.slug === "retro-player");
  assert.equal(await call("get_install_command", { name: "retro-player" }),
    `npx shadcn@latest add "https://weakui.vercel.app/r/retro-player.json?style=${retro.appearance}"`);
  const themes = JSON.parse(await call("list_themes"));
  assert.deepEqual(themes.appearances.map(theme => theme.value), ["polished", "pixel", "neobrutalism", "retro-os", "terminal"]);
  assert.deepEqual(themes.palettes, ["light", "dark"]);
  for (const [name, args] of [
    ["get_component", { name: "no-such-component" }],
    ["get_install_command", { name: "../private" }],
    ["list_components", { category: "no-such-category" }],
    ["search_components", { query: " " }],
  ]) {
    const result = await client.callTool({ name, arguments: args });
    assert.equal(result.isError, true, name);
  }
});
