export const ANALYTICS_COOKIE = "weakui-analytics";
export const CONSENT_CHANGE = "weakui-analytics-change";
export type AnalyticsPreference = "off" | "on" | "protected";

export function hasAnalyticsConsent(cookieHeader: string | null) {
  return cookieHeader?.split(";").some(cookie => cookie.trim() === `${ANALYTICS_COOKIE}=allow`) ?? false;
}

export function browserPreference(): AnalyticsPreference {
  if (typeof document === "undefined") return "off";
  if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true) return "protected";
  try { return hasAnalyticsConsent(document.cookie) ? "on" : "off"; }
  catch { return "off"; }
}

export function setAnalyticsConsent(allow: boolean) {
  if (allow && browserPreference() === "protected") return false;
  try {
    const previouslyAllowed = hasAnalyticsConsent(document.cookie);
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ANALYTICS_COOKIE}=${allow ? "allow" : ""}; Path=/; Max-Age=${allow ? 180 * 86400 : 0}; SameSite=Lax${secure}`;
    const allowed = hasAnalyticsConsent(document.cookie);
    if (previouslyAllowed !== allowed) window.dispatchEvent(new Event(CONSENT_CHANGE));
    return allowed === allow;
  } catch { return false; }
}

/** Purge the previous SDK's identifiers without reading them or touching demo settings. */
export function removeLegacyAnalyticsStorage() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!token) return;
  const base = `ph_${token}_posthog`;
  for (const storageName of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = window[storageName];
      for (const key of [base, base + "__flags", base + "__surveys", `ph_${token}_window_id`, `ph_${token}_primary_window_exists`, `ph_${token}_session_registered_properties`, `__ph_opt_in_out_${token}`]) storage.removeItem(key);
    } catch { /* Browser storage may be blocked. */ }
  }
}

export function subscribeToAnalyticsPreference(notify: () => void) {
  window.addEventListener(CONSENT_CHANGE, notify);
  window.addEventListener("focus", notify);
  window.addEventListener("pageshow", notify);
  document.addEventListener("visibilitychange", notify);
  let store: CookieStore | undefined;
  try { store = window.cookieStore; } catch { /* An embedded document can have an opaque origin. */ }
  store?.addEventListener("change", notify);
  return () => {
    window.removeEventListener(CONSENT_CHANGE, notify);
    window.removeEventListener("focus", notify);
    window.removeEventListener("pageshow", notify);
    document.removeEventListener("visibilitychange", notify);
    store?.removeEventListener("change", notify);
  };
}
