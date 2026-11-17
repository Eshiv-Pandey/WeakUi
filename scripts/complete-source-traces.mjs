import assert from "node:assert/strict";
import { readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";

// Next.js 16.4 Turbopack can omit generated route-action registration chunks
// from NFT when raw app source is excluded. Complete only the compiled entry
// dependencies after the build emits them; public-source exclusions stay intact.
const buildRoot = path.resolve(".next");
const chunksRoot = path.join(buildRoot, "server", "chunks") + path.sep;
const entries = ["server/app/api/components/[slug]/route.js", "server/app/api/blocks/[slug]/route.js", "server/app/r/[name]/route.js"];
let added = 0;
for (const entry of entries) {
  const entryPath = path.join(buildRoot, entry);
  const tracePath = `${entryPath}.nft.json`;
  const code = await readFile(entryPath, "utf8");
  const trace = JSON.parse(await readFile(tracePath, "utf8"));
  const references = [...new Set([...code.matchAll(/"(server\/chunks\/[^"\r\n]+)"/g)].map(match => match[1]))];
  assert(references.length > 0, `${entry} has no parsed runtime chunk references`);
  let changed = false;
  for (const reference of references) {
    const chunk = path.resolve(buildRoot, reference);
    assert(chunk.startsWith(chunksRoot) && chunk.endsWith(".js"), `Unexpected runtime chunk ${reference}`);
    await access(chunk);
    const relative = path.relative(path.dirname(tracePath), chunk).split(path.sep).join("/");
    if (trace.files.includes(relative)) continue;
    trace.files.push(relative);
    changed = true;
    added++;
  }
  if (changed) {
    // This optional Turbopack cache extension parallels the original files.
    // Omit it after appending entries so consumers compute valid file hashes.
    delete trace.fileHashes;
    await writeFile(tracePath, JSON.stringify(trace));
  }
}
console.log(`Source-route tracing complete: ${added} required runtime chunks added.`);
