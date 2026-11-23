// @vitest-environment node
import posthog from "posthog-js/no-external";
import { expect, it } from "vitest";
import { browserAnalyticsOptions } from "../lib/analytics-client";

type SdkEvent = { uuid: string; event: string; properties: Record<string, unknown> };
const sdk = posthog as unknown as {
  config: { before_send: unknown };
  _runBeforeSend: (event: SdkEvent) => SdkEvent | null;
};

it("keeps the public SDK token required for ingestion while removing private event fields", () => {
  const beforeSend = sdk.config.before_send;
  sdk.config.before_send = browserAnalyticsOptions.before_send;
  try {
    const event = sdk._runBeforeSend({
      uuid: "018f6481-2128-7339-a309-04810f312d17",
      event: "$pageview",
      properties: {
        token: "phc_sdk_contract_fixture",
        distinct_id: "anonymous-sdk-fixture",
        "$current_url": "https://weakui.vercel.app/components/button?text=private#secret",
        offering: "components",
        slug: "button",
        email: "private@example.com",
        code: "private code",
        "$set": { email: "private@example.com" },
      },
    });
    expect(event).not.toBeNull();
    expect(event?.properties).toMatchObject({
      token: "phc_sdk_contract_fixture",
      distinct_id: "anonymous-sdk-fixture",
      "$current_url": "https://weakui.vercel.app/components/button",
      channel: "browser",
      environment: "production",
      "$process_person_profile": false,
      "$geoip_disable": true,
    });
    expect(JSON.stringify(event)).not.toMatch(/private|secret/);
  } finally {
    sdk.config.before_send = beforeSend;
  }
});
