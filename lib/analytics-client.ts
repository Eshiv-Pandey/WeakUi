"use client";

import type { PostHog, PostHogConfig } from "posthog-js";
import { analyticsConfig, pageviewProperties, sanitizeBrowserProperties, sanitizeUsageProperties, usageEvents, type UsageEvent, type UsageProperties } from "./analytics";

let clientPromise: Promise<PostHog | null> | undefined;

export const browserAnalyticsOptions: Partial<PostHogConfig> = {
  autocapture: false,
  capture_pageview: false,
  capture_pageleave: false,
  disable_session_recording: true,
  capture_heatmaps: false,
  capture_dead_clicks: false,
  capture_exceptions: false,
  capture_performance: false,
  disable_surveys: true,
  advanced_disable_flags: true,
  disable_external_dependency_loading: true,
  person_profiles: "never",
  persistence: "localStorage",
  respect_dnt: true,
  save_referrer: false,
  save_campaign_params: false,
  mask_all_text: true,
  mask_all_element_attributes: true,
  before_send: event => {
    if (!event || event.event !== "$pageview" && !usageEvents.includes(event.event as UsageEvent)) return null;
    return { uuid: event.uuid, event: event.event, timestamp: event.timestamp, properties: sanitizeBrowserProperties(event.properties) };
  },
};

function client() {
  if (typeof window === "undefined" || navigator.doNotTrack === "1") return Promise.resolve(null);
  const config = analyticsConfig({ enabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED, environment: process.env.NODE_ENV, key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST, site: process.env.NEXT_PUBLIC_SITE_URL }, window.location.origin);
  if (!config) return Promise.resolve(null);
  clientPromise ??= import("posthog-js/no-external").then(({ default: posthog }) => {
    posthog.init(config.key, { ...browserAnalyticsOptions, api_host: config.host, ui_host: config.host.includes("eu.") ? "https://eu.posthog.com" : "https://us.posthog.com" });
    return posthog;
  }).catch(() => null);
  return clientPromise;
}

/** Analytics failures never affect clipboard, exports, navigation or rendering. */
export function captureUsage(event: UsageEvent, properties: UsageProperties) {
  try {
    const safeProperties = sanitizeUsageProperties(properties);
    void client().then(posthog => { try { posthog?.capture(event, safeProperties); } catch {} }).catch(() => {});
  } catch {}
}

export function capturePageview() {
  try {
    const properties = pageviewProperties(window.location.href, document.referrer);
    void client().then(posthog => { try { posthog?.capture("$pageview", properties); } catch {} }).catch(() => {});
  } catch {}
}
