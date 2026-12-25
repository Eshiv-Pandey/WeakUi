# WeakUi MCP server

Give Codex or Claude Code access to the WeakUi React catalogue, its component source and the same install commands used on the website. The TypeScript server runs locally over stdio. It reads the bundled `registry.json` once at startup and can answer queries offline.

## Build

From the repository root, use Node.js 22 or newer.

```sh
npm --prefix packages/mcp ci
npm --prefix packages/mcp run build
```

Use the absolute path to `packages/mcp/dist/server.js` in your client. The server finds its registry relative to that file. A path containing spaces belongs in a single argument.

## Codex

Add a server entry to `~/.codex/config.toml`. Replace the example path with your checkout path. Forward slashes also work on Windows, for example `C:/Projects/WeakUi/packages/mcp/dist/server.js`. After reloading Codex, run `/mcp` to see the connection. [Codex MCP configuration](https://developers.openai.com/codex/mcp/)

```toml
[mcp_servers.weakui]
command = "node"
args = ["/absolute/path/to/WeakUi/packages/mcp/dist/server.js"]
```

## Claude Code

Add this entry to the consuming project's `.mcp.json`, substituting the same absolute path. Use `/mcp` to inspect the server in Claude Code. [Claude Code MCP configuration](https://code.claude.com/docs/en/mcp)

```json
{
  "mcpServers": {
    "weakui": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/WeakUi/packages/mcp/dist/server.js"]
    }
  }
}
```

## Tools

| Tool | Result |
| --- | --- |
| `list_components(category?)` | Slugs grouped by the website's categories. Supply a category such as `Avatars & characters` to narrow the list. |
| `search_components(query)` | Up to 12 matches with a description and category, plus the total match count. |
| `get_component(name)` | Entry-file source, documented props, external dependencies, a working example with its install path, and the install command. |
| `get_install_command(name)` | A copyable `npx shadcn@latest add` command for the component's default collection. |
| `list_themes()` | Appearance values and descriptions, plus the supported light and dark page palettes. |

Use a catalogue slug, display name or React export name for `name`. For example, search for `pixel pets`, then request `get_component("pixel-pets")`. The install command adds the component's supporting modules, styles, assets and licenses to the consuming project.

## Update the snapshot

After changing the component catalogue or public sources, run the following from the repository root. The generator uses the website's dependencies and its existing source-bundle collector.

```sh
npm ci
npm --prefix packages/mcp ci
npm --prefix packages/mcp run generate
npm --prefix packages/mcp test
```

Commit the regenerated `registry.json` with catalogue changes and restart a connected server to load the new snapshot. The generator follows the public catalogue entries into `components/ui`, reads their installable sources and dependencies, and takes the appearance definitions from the library. The stdio smoke test starts the compiled server as a child process and calls all five tools.

Retain the included [MIT license](LICENSE) and applicable [third-party notices](THIRD_PARTY_NOTICES.md) when redistributing source.
