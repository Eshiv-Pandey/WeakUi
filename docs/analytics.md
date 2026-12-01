# Optional usage analytics

WeakUi uses PostHog on the configured production origin after a visitor turns on optional analytics on the Privacy page. Visiting the site, copying source, installing from the registry and exporting stickers work with the default setting of off.

## Configuring a deployment

Set the production environment variables before building the site.

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-production-origin.example
NEXT_PUBLIC_ANALYTICS_ENABLED=true
NEXT_PUBLIC_POSTHOG_KEY=phc_your_project_ingest_token
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

For an EU project, use `https://eu.i.posthog.com`. The public project token allows event ingestion. Keep credentials for reading or managing reports out of public environment variables. Changes to `NEXT_PUBLIC_` variables take effect after a new build. The production origin must match exactly. Preview and development builds have analytics off.

PostHog receives network connection information for browser requests. Its **Discard client IP data** project setting controls IP storage. WeakUi also sets `$geoip_disable` and `$process_person_profile` on its events. [PostHog data storage](https://posthog.com/docs/privacy/data-storage)

## Consent and event data

When a visitor opts in, WeakUi sets a first-party `weakui-analytics=allow` preference cookie for up to 180 days. Withdrawal deletes the cookie and cancels pending browser sends. Do Not Track and Global Privacy Control override previous consent. Each page load creates a fresh random visit ID in memory on the first consented browser event. Multiple routes reached by client-side navigation can share that ID. Reloading or withdrawing consent ends that visit.

| Event | What it measures |
| --- | --- |
| `$pageview` | The current catalogue page after opt-in and on subsequent navigation. Properties can include the public item slug, appearance, referrer origin and bounded campaign labels. |
| `source_opened` | A visitor opened the source tab for a component or block. |
| `install_command_copied` | The browser successfully copied a registry or npm installation command. |
| `code_copied` | The browser successfully copied source, example code, an agent prompt or sticker code. |
| `sticker_exported` | The browser download flow received a generated SVG, PNG, React, HTML or JSON export. |
| `source_zip_downloaded` | The server produced a successful component, block or SVG sticker ZIP response to a consented GET. |
| `registry_item_fetched` | The server produced a successful component or block registry response to a consented GET. |

Browser sends use PostHog's HTTP capture endpoint with the referrer omitted. Explicit usage events carry catalogue metadata such as the slug, appearance, format, finish or item count. Full query strings, URL fragments and free-form editor, clipboard and form content are excluded. Referrers are reduced to their origin. Campaign labels accept letters, digits, dots, underscores and hyphens, up to 80 characters.

Server events have an independent random ID per response. They include a coarse `traffic_kind` of `browser`, `automated` or `unknown`. Raw request headers stay out of the payload. Ordinary command-line registry requests carry no consent cookie and generate no event. Use response totals to measure opted-in source requests. Installation commands copied and registry responses both precede any successful installation.
