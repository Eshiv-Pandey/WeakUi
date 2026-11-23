# Owner analytics

WeakUi has an implemented PostHog integration for Web Analytics and Product Analytics. Production collection requires the owner's project token and deployment configuration below. Once enabled, reports are accessed through the owner's PostHog account. The site publishes only an ingest-only project token, with no reporting credentials or public analytics data endpoint.

## Production configuration

Create or select the owner's PostHog project and set these Vercel variables for the production environment before building:

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-production-origin.example
NEXT_PUBLIC_ANALYTICS_ENABLED=true
NEXT_PUBLIC_POSTHOG_KEY=phc_your_project_ingest_token
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Use `https://eu.i.posthog.com` for an EU project. The configured site origin must match the visited origin exactly. Local servers, preview aliases and tests without a matching production origin do not collect events. Public Next.js variables are fixed at build time, so changing them requires a new production build.

In PostHog Settings > Project > IP data capture configuration, enable **Discard client IP data**. Its API field is `anonymize_ips: true`. This is a provider setting; the deprecated JavaScript `ip: false` option does not discard stored IPs. Restrict project and dashboard access to the owner and explicitly invited administrators. Keep dashboard sharing links disabled.

Official references: [Web Analytics](https://posthog.com/docs/web-analytics), [private dashboards](https://posthog.com/docs/product-analytics/dashboards), [data storage and IP capture](https://posthog.com/docs/privacy/data-storage), and [JavaScript configuration](https://posthog.com/docs/libraries/js/config).

## Collected events

| Event | Trigger and properties |
| --- | --- |
| `$pageview` | First page and client-side route navigation; catalogue path, offering, optional slug and appearance, referrer origin, bounded campaign labels, browser and device metadata. |
| `source_opened` | Opening a component or block source view; offering, slug, appearance and source format. |
| `install_command_copied` | Clipboard write completes successfully; offering, slug, appearance and registry or npm format. |
| `code_copied` | Successful source, example, agent prompt or sticker-code clipboard write; authored metadata only. |
| `source_zip_downloaded` | Successful component, block or SVG sticker ZIP response; offering, slug, appearance, ZIP format and optional sticker finish. |
| `registry_item_fetched` | Successful component or block registry response, including installation CLI requests; offering, slug, appearance and registry format. |
| `sticker_exported` | A generated SVG, PNG, React, HTML or JSON export is handed to the browser download flow; sticker slug or canvas, format, finish or item count. |

Browser events carry `channel: browser`. The SDK keeps an anonymous ID in localStorage to estimate unique visitors and sessions. It never identifies visitors or creates person profiles. Clearing browser storage produces a new anonymous ID. Autocapture, heatmaps, session replay, surveys, exception capture and feature-flag requests are disabled. The SDK loads only after production analytics is enabled and the origin matches.

ZIP and registry responses carry `channel: server` and `traffic_kind: browser`, `automated` or `unknown`. Each response receives a new random event ID rather than a caller ID. These are aggregate response totals and must be excluded from unique-visitor reports. Raw user agents, IPs, cookies, caller referrers and identities are never copied into server events. Responses use `Cache-Control: no-store` so repeated requests reach the instrumented handler. Server capture runs through Next.js `after()` with a three-second network timeout and cannot block or fail a download.

All outgoing browser properties pass through an allowlist. The SDK's public project token is retained because PostHog requires it for ingestion; reporting credentials stay out of the browser. Query strings and URL fragments are removed, referrers retain only their origin, and only alphanumeric campaign labels with dots, underscores or hyphens are accepted, up to 80 characters. Editor text, prompts, copied code, canvas captions, file names, uploads, form values and account details are not analytics properties. Browser and server tracking respect Do Not Track.

An installation-command copy measures intent. A registry response measures a source request. Neither verifies a completed installation. A local export event confirms generated output reached the browser download flow, not that the user saved a file to disk.

## Dashboard layout

Use Web Analytics for visitors, sessions, popular pages, referrers, campaigns, browsers and device types. Filter on `environment: production` and `channel: browser`. Use its date-range control for daily, weekly or custom reporting.

Create a private **WeakUi usage** Product Analytics dashboard with these insights:

1. Total `source_opened`, `install_command_copied`, `code_copied` and `sticker_exported` browser events over time.
2. Most-used component and block slugs, broken down by offering and appearance.
3. Successful source ZIP responses, broken down by offering and slug.
4. Successful registry responses, broken down by offering, slug and `traffic_kind`.
5. Sticker export totals by format, finish and sticker slug or canvas.

Use totals for server response events, rather than unique users. Keep automated registry traffic in its own insight. Exclude a release-verification campaign, such as `utm_campaign=weakui-release-verification`, from normal browser reports when checking a production deployment.

## Release verification

The automated tests exercise origin gating, URL and property sanitization, SDK privacy options, failed SDK initialization and capture, successful-only source response events, Do Not Track, and background network failures. Existing clipboard and sticker tests check that the user flows remain usable with analytics disabled.

Provider setup is complete only after the owner's project token is configured, private dashboard permissions and IP discard are checked, and actual production events appear in the owner's reports. Source implementation and local tests alone do not establish those account-level checks.
