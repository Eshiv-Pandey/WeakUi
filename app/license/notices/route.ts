import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-static";

export async function GET() {
  const notices = await readFile(path.join(process.cwd(), "docs/THIRD_PARTY_NOTICES.md"), "utf8");
  return new Response(notices, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
