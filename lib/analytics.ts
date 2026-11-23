import { isAppearance, type Appearance } from "../components/ui/appearance";

export type AnalyticsOffering = "components" | "blocks" | "stickers" | "site";
export type AnalyticsFormat = "source" | "usage" | "agent-prompt" | "registry" | "npm" | "react" | "html" | "json" | "svg" | "png" | "zip";
export type UsageEvent = "source_opened" | "install_command_copied" | "code_copied" | "sticker_exported";
export type UsageProperties = { offering: AnalyticsOffering; slug?: string; appearance?: Appearance; format?: AnalyticsFormat; finish?: "playful" | "sharp" | "both"; item_count?: number };
export type AnalyticsConfig = { key: string; host: string; origin: string };

const offerings: AnalyticsOffering[] = ["components", "blocks", "stickers", "site"];
const formats: AnalyticsFormat[] = ["source", "usage", "agent-prompt", "registry", "npm", "react", "html", "json", "svg", "png", "zip"];
export const usageEvents: UsageEvent[] = ["source_opened", "install_command_copied", "code_copied", "sticker_exported"];
const campaigns = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const safeLabel = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/;

/** Production aliases must match exactly; dev servers and preview URLs stay out. */
export function analyticsConfig(input: { enabled?: string; environment?: string; key?: string; host?: string; site?: string }, currentOrigin: string): AnalyticsConfig | null {
  if (input.enabled !== "true" || input.environment !== "production" || !input.key?.startsWith("phc_")) return null;
  try {
    const site = new URL(input.site ?? "");
    const host = new URL(input.host || "https://us.i.posthog.com");
    if (site.protocol !== "https:" || host.protocol !== "https:" || site.username || site.password || host.username || host.password) return null;
    if (site.hostname === "localhost" || site.hostname.endsWith(".localhost") || site.hostname.endsWith(".local") || !site.hostname.includes(".") || /^[\d.:\[\]]+$/.test(site.hostname)) return null;
    if (new URL(currentOrigin).origin !== site.origin) return null;
    return { key: input.key, host: host.origin, origin: site.origin };
  } catch { return null; }
}

export function sanitizeUsageProperties(input: Record<string, unknown>): Record<string, string | number> {
  const output: Record<string, string | number> = {};
  if (offerings.includes(input.offering as AnalyticsOffering)) output.offering = input.offering as string;
  if (typeof input.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) && input.slug.length <= 80) output.slug = input.slug;
  if (typeof input.appearance === "string" && isAppearance(input.appearance)) output.appearance = input.appearance;
  if (formats.includes(input.format as AnalyticsFormat)) output.format = input.format as string;
  if (["playful", "sharp", "both"].includes(input.finish as string)) output.finish = input.finish as string;
  if (typeof input.item_count === "number" && Number.isInteger(input.item_count) && input.item_count >= 0 && input.item_count <= 1000) output.item_count = input.item_count;
  return output;
}

function cataloguePath(pathname: string) {
  if (["/", "/components", "/blocks", "/stickers", "/docs", "/pricing", "/portfolio", "/classic"].includes(pathname)) return pathname;
  if (/^\/(?:components|blocks|blocks\/category|preview\/blocks)\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/.test(pathname) && pathname.length <= 120) return pathname.replace(/\/$/, "");
  return "/404";
}

function cleanUrl(value: unknown, referrer = false) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return undefined;
    return url.origin + (referrer ? "/" : cataloguePath(url.pathname));
  } catch { return undefined; }
}

/** Only authored catalogue metadata and bounded campaign labels reach the provider. */
export function pageviewProperties(href: string, referrer: string): Record<string, unknown> {
  const url = new URL(href);
  const pathname = cataloguePath(url.pathname);
  const properties: Record<string, unknown> = { "$current_url": url.origin + pathname, "$pathname": pathname, "$host": url.host, offering: pathname.startsWith("/components") ? "components" : pathname.startsWith("/blocks") || pathname.startsWith("/preview/blocks") ? "blocks" : pathname === "/stickers" ? "stickers" : "site" };
  const slug = /^\/(?:components|blocks|preview\/blocks)\/([a-z0-9-]+)$/.exec(pathname)?.[1];
  if (slug) properties.slug = slug;
  const appearance = url.searchParams.get("style");
  if (appearance && isAppearance(appearance)) properties.appearance = appearance;
  const cleanReferrer = cleanUrl(referrer, true);
  if (cleanReferrer) {
    properties.$referrer = cleanReferrer;
    properties.$referring_domain = new URL(cleanReferrer).hostname;
  }
  for (const campaign of campaigns) {
    const value = url.searchParams.get(campaign);
    if (value && safeLabel.test(value)) properties[campaign] = value;
  }
  return properties;
}

const sdkStrings = new Set(["distinct_id", "$device_id", "$session_id", "$window_id", "$anon_distinct_id", "$browser", "$browser_language", "$browser_language_prefix", "$os", "$device_type", "$lib", "$lib_version", "$insert_id", "$referring_domain", "$initial_referring_domain", "$session_entry_referrer_host", "$session_entry_host", "$host"]);
const sdkNumbers = new Set(["$browser_version", "$screen_height", "$screen_width", "$viewport_height", "$viewport_width", "$os_version"]);
const sdkUrls = new Set(["$current_url", "$initial_current_url", "$session_entry_url"]);
const sdkReferrers = new Set(["$referrer", "$initial_referrer", "$session_entry_referrer"]);
const sdkPaths = new Set(["$pathname", "$initial_pathname", "$session_entry_pathname"]);

/** SDK defaults also pass through this boundary, including persisted attribution. */
export function sanitizeBrowserProperties(input: Record<string, unknown>): Record<string, unknown> {
  const output: Record<string, unknown> = { ...sanitizeUsageProperties(input), channel: "browser", environment: "production", "$process_person_profile": false, "$geoip_disable": true };
  for (const [key, value] of Object.entries(input)) {
    // PostHog injects its public project token and drops events if it is removed.
    if (key === "token" && typeof value === "string" && value.length <= 160 && /^phc_[a-zA-Z0-9_-]+$/.test(value)) output.token = value;
    else if (sdkStrings.has(key) && typeof value === "string" && value.length <= 160) output[key] = value;
    else if (sdkNumbers.has(key) && (typeof value === "string" && value.length <= 30 || typeof value === "number" && Number.isFinite(value))) output[key] = value;
    else if (sdkUrls.has(key) || sdkReferrers.has(key)) {
      const clean = cleanUrl(value, sdkReferrers.has(key));
      if (clean) output[key] = clean;
    } else if (sdkPaths.has(key) && typeof value === "string") output[key] = cataloguePath(value);
    else if (campaigns.some(campaign => key === campaign || key === `$initial_${campaign}`) && typeof value === "string" && safeLabel.test(value)) output[key] = value;
  }
  return output;
}
