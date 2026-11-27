"use client";

import { analyticsConfig, pageviewProperties, sanitizeUsageProperties, usageEvents, type UsageEvent, type UsageProperties } from "./analytics";
import { browserPreference } from "./analytics-consent";

let visit: { id: string; requests: AbortController } | undefined;

export function endAnalyticsVisit() {
  visit?.requests.abort();
  visit = undefined;
}

/** A consented visit lasts only for this document. Failed or cancelled requests are never retried. */
function send(event: UsageEvent | "$pageview", properties: Record<string, unknown>) {
  if (browserPreference() !== "on") {
    endAnalyticsVisit();
    return;
  }
  const config = analyticsConfig({ enabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED, environment: process.env.NODE_ENV, key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST, site: process.env.NEXT_PUBLIC_SITE_URL }, window.location.origin);
  if (!config) return;
  visit ??= { id: crypto.randomUUID(), requests: new AbortController() };
  void fetch(`${config.host}/capture/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: visit.requests.signal,
    keepalive: true,
    body: JSON.stringify({
      api_key: config.key, event, timestamp: new Date().toISOString(),
      properties: { ...properties, channel: "browser", environment: "production", distinct_id: visit.id, $session_id: visit.id, $process_person_profile: false, $geoip_disable: true },
    }),
  }).catch(() => {});
}

export function captureUsage(event: UsageEvent, properties: UsageProperties) {
  try {
    if (usageEvents.includes(event)) send(event, sanitizeUsageProperties(properties));
  } catch { /* Analytics must not interrupt a copy, installation or export. */ }
}

export function capturePageview() {
  try { send("$pageview", pageviewProperties(window.location.href, document.referrer)); }
  catch { /* Navigation remains available when the browser blocks analytics. */ }
}
