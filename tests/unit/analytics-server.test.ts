import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const background = vi.hoisted(() => ({ callbacks: [] as (() => Promise<void>)[], after: vi.fn(), zip: vi.fn(), registry: vi.fn() }));
vi.mock("next/server", () => ({ after: background.after }));
vi.mock("../../src/lib/components", () => ({ findComponent: (slug: string) => slug === "button" ? { slug } : undefined }));
vi.mock("../../src/lib/source-bundle", () => ({ componentZip: background.zip }));
vi.mock("../../src/lib/component-registry", () => ({ componentRegistryItem: background.registry }));
vi.mock("../../src/lib/blocks", () => ({ findInstallableBlock: (slug: string) => slug === "sample-hero" ? { slug } : undefined }));
vi.mock("../../src/lib/block-source", () => ({ blockZip: background.zip, blockRegistryItem: background.registry }));

beforeEach(() => {
  vi.resetModules();
  background.callbacks.length = 0;
  background.after.mockImplementation(callback => background.callbacks.push(callback));
  background.zip.mockReset().mockResolvedValue(new Uint8Array([80, 75, 3, 4]));
  background.registry.mockReset().mockResolvedValue({ name: "sample", type: "registry:component", files: [] });
  vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "true"); vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test_ingest_only");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://us.i.posthog.com"); vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://weakui.vercel.app");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("1", { status: 200 })));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("aggregate successful source responses", () => {
  it("returns a successful ZIP before sending a bounded event without the caller's identity", async () => {
    const { GET } = await import("../../src/app/api/components/[slug]/route");
    const request = new Request("https://weakui.vercel.app/api/components/button?style=terminal&token=private", { headers: { "user-agent": "shadcn/3.0 private-user", cookie: "private-session=fixture; weakui-analytics=allow", "x-forwarded-for": "203.0.113.1", referer: "https://private.example/account" } });
    const response = await GET(request, { params: Promise.resolve({ slug: "button" }) });
    expect(response.status).toBe(200); expect(response.headers.get("Content-Type")).toBe("application/zip");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(new Uint8Array([80, 75, 3, 4]));
    expect(fetch).not.toHaveBeenCalled(); expect(background.callbacks).toHaveLength(1);
    await background.callbacks[0]();
    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("https://us.i.posthog.com/capture/");
    const payload = JSON.parse(options?.body as string);
    expect(payload.event).toBe("source_zip_downloaded");
    expect(payload.properties).toEqual({ offering: "components", slug: "button", appearance: "terminal", format: "zip", channel: "server", environment: "production", traffic_kind: "automated", distinct_id: expect.stringMatching(/^response-[a-f0-9-]+$/), "$process_person_profile": false, "$geoip_disable": true });
    expect(JSON.stringify(payload)).not.toMatch(/private|203\.0\.113/);
  });

  it("tracks component and block registry responses as source requests with independent aggregate IDs", async () => {
    const { GET } = await import("../../src/app/r/[name]/route");
    for (const name of ["button.json", "block-sample-hero.json", "button.json"]) {
      const response = await GET(new Request(`https://weakui.vercel.app/r/${name}`, { headers: {cookie: "weakui-analytics=allow"} }), { params: Promise.resolve({ name }) });
      expect(response.status).toBe(200); expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    }
    expect(background.registry).toHaveBeenCalledTimes(2);
    expect(background.callbacks).toHaveLength(3);
    for (const callback of background.callbacks) await callback();
    const events = vi.mocked(fetch).mock.calls.map(([, options]) => JSON.parse(options?.body as string));
    expect(events.map(event => event.event)).toEqual(["registry_item_fetched", "registry_item_fetched", "registry_item_fetched"]);
    expect(events.map(event => event.properties.offering)).toEqual(["components", "blocks", "components"]);
    expect(new Set(events.map(event => event.properties.distinct_id)).size).toBe(3);
  });

  it("does not record missing, invalid or failed source responses", async () => {
    const { GET: zip } = await import("../../src/app/api/components/[slug]/route");
    const { GET: registry } = await import("../../src/app/r/[name]/route");
    expect((await zip(new Request("https://weakui.vercel.app/api/components/missing"), { params: Promise.resolve({ slug: "missing" }) })).status).toBe(404);
    expect((await registry(new Request("https://weakui.vercel.app/r/button.json?style=missing"), { params: Promise.resolve({ name: "button.json" }) })).status).toBe(400);
    background.registry.mockRejectedValueOnce(new Error("Source read failed"));
    expect((await registry(new Request("https://weakui.vercel.app/r/button.json"), { params: Promise.resolve({ name: "button.json" }) })).status).toBe(500);
    background.zip.mockRejectedValueOnce(new Error("Source read failed"));
    await expect(zip(new Request("https://weakui.vercel.app/api/components/button"), { params: Promise.resolve({ slug: "button" }) })).rejects.toThrow("Source read failed");
    expect(background.callbacks).toHaveLength(0); expect(fetch).not.toHaveBeenCalled();
  });

  it("does not collect preview, local or Do Not Track requests and survives an unavailable analytics endpoint", async () => {
    const { captureServerResponse } = await import("../../src/lib/analytics-server");
    for (const url of ["http://localhost:3000/api/components/button", "https://weakui-preview.vercel.app/api/components/button"]) captureServerResponse(new Request(url, { headers: { cookie: "weakui-analytics=allow" } }), "source_zip_downloaded", { offering: "components", slug: "button" });
    for (const headers of [
      new Headers(), new Headers({ cookie: "unrelated=allow" }),
      new Headers({ cookie: "weakui-analytics=allow", dnt: "1" }),
      new Headers({ cookie: "weakui-analytics=allow", "sec-gpc": "1" }),
    ]) captureServerResponse(new Request("https://weakui.vercel.app/api/components/button", { headers }), "source_zip_downloaded", { offering: "components", slug: "button" });
    captureServerResponse(new Request("https://weakui.vercel.app/api/components/button", { method: "HEAD", headers: { cookie: "weakui-analytics=allow" } }), "source_zip_downloaded", { offering: "components", slug: "button" });
    expect(background.callbacks).toHaveLength(0);
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Analytics unavailable"));
    const { GET } = await import("../../src/app/api/components/[slug]/route");
    expect((await GET(new Request("https://weakui.vercel.app/api/components/button", { headers: {cookie: "weakui-analytics=allow"} }), { params: Promise.resolve({ slug: "button" }) })).status).toBe(200);
    await expect(background.callbacks[0]()).resolves.toBeUndefined();
  });
});
