"use client";

import { useState, useSyncExternalStore } from "react";
import { capturePageview } from "../../lib/analytics-client";
import { browserPreference, setAnalyticsConsent, subscribeToAnalyticsPreference } from "../../lib/analytics-consent";

export function AnalyticsPreference() {
  const preference = useSyncExternalStore(subscribeToAnalyticsPreference, browserPreference, () => "off" as const);
  const [failed, setFailed] = useState(false);
  const protectedByBrowser = preference === "protected";
  return (
    <section className="privacy-preference" aria-labelledby="analytics-title">
      <h2 id="analytics-title">Your analytics choice</h2>
      <label>
        <input
          type="checkbox" role="switch" checked={preference === "on"}
          aria-describedby="analytics-status" disabled={protectedByBrowser}
          onChange={event => {
            const allow = event.currentTarget.checked;
            const saved = setAnalyticsConsent(allow);
            setFailed(!saved);
            if (allow && saved) capturePageview();
          }}
        />
        Allow optional analytics
      </label>
      <p id="analytics-status" role="status">
        {failed ? "Your browser could not save this change. Check its cookie settings and try again."
          : protectedByBrowser ? "Off. Your browser sends a privacy signal that WeakUi honors."
          : preference === "on" ? "On for this browser. Turn it off here at any time."
          : "Off. You can use every component with this setting."}
      </p>
    </section>
  );
}
