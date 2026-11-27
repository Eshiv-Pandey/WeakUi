"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { capturePageview, endAnalyticsVisit } from "../../lib/analytics-client";
import { browserPreference, hasAnalyticsConsent, removeLegacyAnalyticsStorage, setAnalyticsConsent, subscribeToAnalyticsPreference } from "../../lib/analytics-consent";

export function SiteAnalytics() {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);
  useEffect(() => {
    removeLegacyAnalyticsStorage();
    const sync = () => {
      const preference = browserPreference();
      if (preference !== "on") {
        endAnalyticsVisit();
        lastPage.current = null;
        if (preference === "protected") {
          try { if (hasAnalyticsConsent(document.cookie)) setAnalyticsConsent(false); }
          catch { /* Cookies may be inaccessible in embedded browsers. */ }
        }
      }
    };
    sync();
    return subscribeToAnalyticsPreference(sync);
  }, []);
  useEffect(() => {
    if (!pathname || lastPage.current === pathname || browserPreference() !== "on") return;
    lastPage.current = pathname;
    capturePageview();
  }, [pathname]);
  return null;
}
