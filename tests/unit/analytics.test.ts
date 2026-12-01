import { describe, expect, it } from "vitest";
import { analyticsConfig, pageviewProperties, sanitizeUsageProperties } from "../../src/lib/analytics";

const production = { enabled: "true", environment: "production", key: "phc_test_ingest_only", site: "https://weakui.vercel.app", host: "https://us.i.posthog.com" };

describe("production analytics boundary", () => {
  it("requires a configured production origin and excludes development, previews and missing keys", () => {
    expect(analyticsConfig(production, production.site)).toEqual({ key: production.key, origin: production.site, host: production.host });
    for (const origin of ["http://localhost:3000", "https://weakui-preview.vercel.app", "https://weakui.vercel.app.evil.example"]) expect(analyticsConfig(production, origin)).toBeNull();
    for (const input of [{ ...production, enabled: "false" }, { ...production, environment: "preview" }, { ...production, key: "" }, { ...production, site: "http://localhost:3000" }, { ...production, host: "javascript:alert(1)" }]) expect(analyticsConfig(input, production.site)).toBeNull();
  });

  it("keeps catalogue paths, appearances and bounded campaigns while removing editor text and private URL fields", () => {
    const properties = pageviewProperties("https://weakui.vercel.app/components/button?style=terminal&utm_source=github&utm_medium=social&utm_campaign=launch-week&utm_term=user%40example.com&text=secret-editor-content#private-token", "https://github.com/WeakUi/WeakUi?token=secret");
    expect(properties).toEqual({ "$current_url": "https://weakui.vercel.app/components/button", "$pathname": "/components/button", "$host": "weakui.vercel.app", offering: "components", slug: "button", appearance: "terminal", "$referrer": "https://github.com/", "$referring_domain": "github.com", utm_source: "github", utm_medium: "social", utm_campaign: "launch-week" });
    expect(JSON.stringify(properties)).not.toMatch(/secret|private-token|user@/);
    expect(pageviewProperties("https://weakui.vercel.app/private/user@example.com", "").$pathname).toBe("/404");
  });

  it("limits explicit events to authored metadata and excludes code, captions, files and identity", () => {
    expect(sanitizeUsageProperties({ offering: "stickers", slug: "canvas", format: "react", item_count: 4, finish: "playful", code: "private code", caption: "personal message", file: "photo.png", email: "user@example.com" })).toEqual({ offering: "stickers", slug: "canvas", format: "react", item_count: 4, finish: "playful" });
    expect(sanitizeUsageProperties({ offering: "unknown", slug: "user@example.com", appearance: "missing", format: "private-code", item_count: Infinity })).toEqual({});
  });
});
