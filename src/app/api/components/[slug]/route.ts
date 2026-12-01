import { parseAppearance } from "../../../../components/ui/appearance";
import { findComponentSource } from "../../../../lib/component-source-definition";
import { componentZip } from "../../../../lib/source-bundle";
import { captureServerResponse } from "../../../../lib/analytics-server";
export const runtime = "nodejs";
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const component = findComponentSource((await params).slug);
  if (!component) return new Response("Component not found", { status: 404 });
  const appearance = parseAppearance(new URL(request.url).searchParams.get("style"));
  const zip = await componentZip(component, appearance);
  const response = new Response(new Uint8Array(zip), { headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="weakui-${component.slug}.zip"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  captureServerResponse(request, "source_zip_downloaded", { offering: "components", slug: component.slug, appearance, format: "zip" });
  return response;
}
