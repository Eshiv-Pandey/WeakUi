import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }));
vi.mock("posthog-js/no-external", () => ({ default: sdk }));

beforeEach(() => {
  vi.resetModules(); sdk.init.mockReset(); sdk.capture.mockReset();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test_ingest_only");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://us.i.posthog.com");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://weakui.vercel.app");
  vi.stubGlobal("window", { location: { origin: "https://weakui.vercel.app", href: "https://weakui.vercel.app/components/button?style=polished&text=private" } });
  vi.stubGlobal("document", { referrer: "https://github.com/WeakUi/WeakUi?token=secret" });
  vi.stubGlobal("navigator", { doNotTrack: "0" });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("deferred PostHog browser capture", () => {
  it("initializes once with anonymous-only options and captures sanitized page and usage metadata", async () => {
    const { capturePageview, captureUsage } = await import("../lib/analytics-client");
    capturePageview();
    captureUsage("code_copied", { offering: "components", slug: "button", appearance: "polished", format: "usage" });
    await vi.waitFor(() => expect(sdk.capture).toHaveBeenCalledTimes(2));
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.init).toHaveBeenCalledWith("phc_test_ingest_only", expect.objectContaining({ autocapture: false, capture_pageview: false, capture_pageleave: false, disable_session_recording: true, capture_heatmaps: false, capture_exceptions: false, person_profiles: "never", persistence: "localStorage", respect_dnt: true, advanced_disable_flags: true, disable_external_dependency_loading: true }));
    expect(sdk.capture).toHaveBeenCalledWith("$pageview", expect.objectContaining({ "$current_url": "https://weakui.vercel.app/components/button", "$referrer": "https://github.com/" }));
    expect(JSON.stringify(sdk.capture.mock.calls)).not.toMatch(/private|secret/);
  });

  it("does not load the SDK when disabled, outside production or when Do Not Track is enabled", async () => {
    const { captureUsage } = await import("../lib/analytics-client");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "false");
    captureUsage("code_copied", { offering: "components", slug: "button" });
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "true"); vi.stubEnv("NODE_ENV", "development");
    captureUsage("code_copied", { offering: "components", slug: "button" });
    vi.stubEnv("NODE_ENV", "production"); vi.stubGlobal("navigator", { doNotTrack: "1" });
    captureUsage("code_copied", { offering: "components", slug: "button" });
    await Promise.resolve();
    expect(sdk.init).not.toHaveBeenCalled(); expect(sdk.capture).not.toHaveBeenCalled();
  });

  it("drops unconfigured SDK events, recording payloads and unexpected properties at send time", async () => {
    const { browserAnalyticsOptions } = await import("../lib/analytics-client");
    const beforeSend = browserAnalyticsOptions.before_send;
    expect(typeof beforeSend).toBe("function");
    if (typeof beforeSend !== "function") throw new Error("Missing analytics send boundary");
    for (const event of ["$autocapture", "$snapshot", "$identify", "$exception"]) expect(beforeSend({ uuid: "event-id", event, properties: { text: "private" } })).toBeNull();
    const sent = beforeSend({ uuid: "event-id", event: "code_copied", properties: { offering: "components", slug: "button", code: "private" }, "$set": { email: "private@example.com" }, "$set_once": { name: "Private" } });
    expect(sent?.properties).toEqual({ offering: "components", slug: "button", channel: "browser", environment: "production", "$process_person_profile": false, "$geoip_disable": true });
    expect(sent).not.toHaveProperty("$set"); expect(sent).not.toHaveProperty("$set_once");
  });

  it("swallows SDK initialization and capture failures", async () => {
    sdk.init.mockImplementationOnce(() => { throw new Error("SDK unavailable"); });
    let { captureUsage } = await import("../lib/analytics-client");
    expect(() => captureUsage("install_command_copied", { offering: "components", slug: "button", format: "registry" })).not.toThrow();
    await vi.waitFor(() => expect(sdk.init).toHaveBeenCalledOnce());
    expect(sdk.capture).not.toHaveBeenCalled();
    vi.resetModules(); sdk.capture.mockImplementationOnce(() => { throw new Error("Blocked network"); });
    ({ captureUsage } = await import("../lib/analytics-client"));
    expect(() => captureUsage("install_command_copied", { offering: "components", slug: "button", format: "registry" })).not.toThrow();
    await vi.waitFor(() => expect(sdk.capture).toHaveBeenCalledOnce());
  });
});
