import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hasAnalyticsConsent } from "../../src/lib/analytics-consent";

const site = "https://weakui.vercel.app";
const project = "phc_test_ingest_only";
const href = site + "/components/button?style=polished&text=private#secret";
let cookie = "";
let send = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", site);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", project);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://us.i.posthog.com");
  vi.stubGlobal("navigator", { doNotTrack: "0" });
  const target = new EventTarget();
  const location = new URL(href);
  vi.stubGlobal("location", location);
  vi.stubGlobal("window", Object.assign(target, { location, localStorage: new Map(), sessionStorage: new Map() }));
  cookie = "";
  vi.stubGlobal("document", {
    get cookie() { return cookie; },
    set cookie(value: string) { cookie = value.includes("Max-Age=0;") ? "" : value.split(";")[0]; },
    referrer: "https://github.com/WeakUi/WeakUi?token=secret",
  });
  send = vi.fn<typeof fetch>().mockResolvedValue(new Response("1"));
  vi.stubGlobal("fetch", send);
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("consented browser analytics", () => {
  it("sends the ingestion token, random visit and only catalogue metadata after explicit opt-in", async () => {
    const { capturePageview, captureUsage } = await import("../../src/lib/analytics-client");
    const { setAnalyticsConsent } = await import("../../src/lib/analytics-consent");
    capturePageview();
    expect(send).not.toHaveBeenCalled();
    expect(setAnalyticsConsent(true)).toBe(true);
    capturePageview();
    captureUsage("code_copied", { offering: "components", slug: "button", format: "usage" });
    expect(send).toHaveBeenCalledTimes(2);
    const [endpoint, options] = send.mock.calls[0];
    expect(endpoint).toBe("https://us.i.posthog.com/capture/");
    expect(options).toMatchObject({ method: "POST", credentials: "omit", referrerPolicy: "no-referrer" });
    const page = JSON.parse(String(options?.body));
    const copy = JSON.parse(String(send.mock.calls[1][1]?.body));
    expect(page).toMatchObject({ api_key: project, event: "$pageview", properties: {
      "$current_url": site + "/components/button", "$referrer": "https://github.com/",
      "$process_person_profile": false, "$geoip_disable": true, distinct_id: expect.stringMatching(/^[a-f\d-]{36}$/),
    } });
    expect(copy.properties.distinct_id).toBe(page.properties.distinct_id);
    expect(copy.properties.$session_id).toBe(page.properties.$session_id);
    expect(JSON.stringify(send.mock.calls)).not.toMatch(/private|secret/);
  });

  it("stops collection after withdrawal, cancels pending sends and starts a fresh visit on re-enrollment", async () => {
    const { capturePageview, captureUsage } = await import("../../src/lib/analytics-client");
    const { setAnalyticsConsent } = await import("../../src/lib/analytics-consent");
    setAnalyticsConsent(true);
    capturePageview();
    setAnalyticsConsent(false);
    expect(hasAnalyticsConsent(cookie)).toBe(false);
    captureUsage("source_opened", { offering: "components" });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][1]?.signal?.aborted).toBe(true);
    setAnalyticsConsent(true);
    capturePageview();
    expect(JSON.parse(String(send.mock.calls[1][1]?.body)).properties.distinct_id)
      .not.toBe(JSON.parse(String(send.mock.calls[0][1]?.body)).properties.distinct_id);
  });

  it("honors Do Not Track and Global Privacy Control, even with a previous affirmative cookie", async () => {
    const { capturePageview } = await import("../../src/lib/analytics-client");
    const { setAnalyticsConsent, browserPreference } = await import("../../src/lib/analytics-consent");
    setAnalyticsConsent(true);
    for (const signal of [{ doNotTrack: "1" }, { globalPrivacyControl: true }]) {
      vi.stubGlobal("navigator", signal);
      expect(browserPreference()).toBe("protected");
      expect(setAnalyticsConsent(true)).toBe(false);
      capturePageview();
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("ignores disabled, unconfigured, local and preview deployments and tolerates network failure", async () => {
    const { capturePageview } = await import("../../src/lib/analytics-client");
    cookie = "weakui-analytics=allow";
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "false");
    capturePageview();
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENABLED", "true");
    vi.stubEnv("NODE_ENV", "development");
    capturePageview();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.vercel.app");
    capturePageview();
    expect(send).not.toHaveBeenCalled();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", site);
    send.mockRejectedValueOnce(new Error("network unavailable"));
    expect(capturePageview).not.toThrow();
    expect(send).toHaveBeenCalledOnce();
  });
});
