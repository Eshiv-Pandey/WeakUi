import { findInstallableBlock } from "../../../../lib/blocks";
import { blockSource, blockZip } from "../../../../lib/block-source";
import { captureServerResponse } from "../../../../lib/analytics-server";
export const runtime = "nodejs";
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const block = findInstallableBlock((await params).slug);
  if (!block) return new Response("Block not found", { status: 404 });
  const headers = { "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" };
  try {
    const format = new URL(request.url).searchParams.get("format");
    if (format && format !== "source") return Response.json({ error: "Unknown source format" }, { status: 400 });
    if (format === "source") {
      const bundle = await blockSource(block);
      const files = Object.fromEntries(Object.entries(bundle.files).filter(([name]) => /\.(?:tsx?|css|md|txt)$/.test(name) || name === "LICENSE").map(([name, bytes]) => [name, Buffer.from(bytes).toString("utf8")]));
      return Response.json({ files }, { headers });
    }
    const response = new Response(new Uint8Array(await blockZip(block)), { headers: { ...headers, "Cache-Control": "no-store", "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="weakui-block-${block.slug}.zip"` } });
    captureServerResponse(request, "source_zip_downloaded", { offering: "blocks", slug: block.slug, appearance: "polished", format: "zip" });
    return response;
  } catch { return Response.json({ error: "Source unavailable" }, { status: 500, headers: { "Cache-Control": "no-store" } }); }
}
