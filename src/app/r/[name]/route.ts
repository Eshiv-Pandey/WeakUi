import { isAppearance } from "../../../components/ui/appearance";
import { findComponentSource } from "../../../lib/component-source-definition";
import { componentRegistryItem } from "../../../lib/component-registry";
import { findInstallableBlock } from "../../../lib/blocks";
import { blockRegistryItem } from "../../../lib/block-source";
import { captureServerResponse } from "../../../lib/analytics-server";
import { sourceTransport } from "../../../lib/source-transport-cache";

export const runtime = "nodejs";

/** Public catalogue names select trusted entries; URL values never become file paths. */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\.json)?$/.test(name)) return Response.json({ error: "Component not found" }, { status: 404 });
  if (name.startsWith("block-")) {
    const block = findInstallableBlock(name.replace(/\.json$/, "").slice(6));
    if (!block) return Response.json({ error: "Block not found" }, { status: 404 });
    const style = new URL(request.url).searchParams.get("style");
    if (style && style !== "polished") return Response.json({ error: "Blocks support the Polished collection" }, { status: 400 });
    try {
      const body = await sourceTransport(`registry:block:${process.cwd()}:${block.slug}`, async () => new TextEncoder().encode(JSON.stringify(await blockRegistryItem(block))));
      const response = new Response(new Uint8Array(body), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": "*" } });
      captureServerResponse(request, "registry_item_fetched", { offering: "blocks", slug: block.slug, appearance: "polished", format: "registry" });
      return response;
    }
    catch { return Response.json({ error: "Registry item unavailable" }, { status: 500, headers: { "Cache-Control": "no-store" } }); }
  }
  const component = findComponentSource(name.replace(/\.json$/, ""));
  if (!component) return Response.json({ error: "Component not found" }, { status: 404 });
  const style = new URL(request.url).searchParams.get("style") ?? "polished";
  if (!isAppearance(style)) return Response.json({ error: "Unknown appearance" }, { status: 400 });
  try {
    const body = await sourceTransport(`registry:component:${process.cwd()}:${component.slug}:${style}`, async () => new TextEncoder().encode(JSON.stringify(await componentRegistryItem(component, style))));
    const response = new Response(new Uint8Array(body), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": "*" } });
    captureServerResponse(request, "registry_item_fetched", { offering: "components", slug: component.slug, appearance: style, format: "registry" });
    return response;
  } catch {
    return Response.json({ error: "Registry item unavailable" }, { status: 500, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  }
}
