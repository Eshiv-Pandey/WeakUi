import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { analyticsConfig, sanitizeUsageProperties, type UsageProperties } from "./analytics";
import { hasAnalyticsConsent } from "./analytics-consent";

export type ServerUsageEvent = "source_zip_downloaded" | "registry_item_fetched";

/** No caller ID, IP, cookies, referrer or raw user agent are retained. */
export function captureServerResponse(request: Request, event: ServerUsageEvent, properties: UsageProperties) {
  try {
    if (request.method !== "GET" || !hasAnalyticsConsent(request.headers.get("cookie")) || request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") return;
    const config = analyticsConfig({ enabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED, environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV, key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST, site: process.env.NEXT_PUBLIC_SITE_URL }, request.url);
    if (!config) return;
    const agent = request.headers.get("user-agent") ?? "";
    const traffic = /shadcn|node|npm|pnpm|yarn|curl|wget|python|bot|crawler|spider|headless|playwright/i.test(agent) ? "automated" : /Mozilla\//.test(agent) ? "browser" : "unknown";
    const payload = { api_key: config.key, event, timestamp: new Date().toISOString(), properties: { ...sanitizeUsageProperties(properties), channel: "server", environment: "production", traffic_kind: traffic, distinct_id: `response-${randomUUID()}`, "$process_person_profile": false, "$geoip_disable": true } };
    after(async () => {
      try { await fetch(`${config.host}/capture/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), cache: "no-store", signal: AbortSignal.timeout(3000) }); } catch {}
    });
  } catch {}
}
