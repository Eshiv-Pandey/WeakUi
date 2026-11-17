# Launch checklist

Updated: 17 November 2026.

This is the working release list for the current oRangeUi offering. The readiness percentage discussed with the owner is an estimate, not a score calculated from these checkboxes. Historical implementation and verification receipts remain in [STATUS.md](STATUS.md).

## Remaining release work

- [ ] Upgrade Next.js to clear the current moderate security advisory, then verify the production audit and build.
- [ ] Resolve MorphIcon's ES2020 portable-source compilation failure and verify its ZIP and registry installation in a fresh consumer project.
- [ ] Finish the agreed Blocks expansion, with at least five original examples per category as recorded in [BLOCKS_PLAN.md](BLOCKS_PLAN.md).
- [ ] Complete the current catalogue's release checks across appearances and themes, including real phones, Safari and fresh-project installations.
- [ ] Verify the hosted deployment, production origin, canonical metadata, sitemap, public registry URLs and source downloads.
- [ ] Add owner analytics with a private dashboard and verified production events, following the proposed scope below.

## Owner analytics

Status: planned. The owner requested analytics as an additional launch item on 17 November 2026. Provider setup, tracking and the dashboard are pending implementation.

### Recommended approach

Use PostHog's hosted Web Analytics and a private Product Analytics dashboard for the initial launch. Its existing dashboard supplies traffic reporting and custom event insights. The owner accesses reports through their PostHog account. A dedicated `/admin/analytics` page remains an optional follow-up if reports need to live inside oRangeUi; that page and its data endpoints would require owner authentication.

Official references: [Web Analytics](https://posthog.com/docs/web-analytics) and [Product Analytics dashboards](https://posthog.com/docs/product-analytics/dashboards).

### Metrics to track

| Metric | Collection point |
| --- | --- |
| Visitors, pageviews and popular component or block pages | Public page navigation |
| Referrers, campaigns, devices and browsers | Traffic metadata |
| `source_opened` | Opening a component or block's source view |
| `install_command_copied` | Successful copy of an installation command |
| `code_copied` | Successful copy of source or example code |
| `source_zip_downloaded` | Successful source ZIP response, tagged by component or block slug |
| `registry_item_fetched` | Successful registry response, including requests from installation CLIs |
| `sticker_exported` | Successful sticker export |

Use offering, slug, appearance and source format as event properties where applicable. Installation-command copies measure installation intent. Registry fetches measure source requests; neither verifies a completed installation. Report automated registry traffic separately from browser visits.

### Completion checks

- [ ] Configure the analytics project and restrict the dashboard to the owner and explicitly invited administrators.
- [ ] Add page tracking and explicit usage events. Collect usage metadata while keeping editor text, chat content and uploaded files out of analytics.
- [ ] Track successful ZIP and registry responses on the server so installation CLI requests are included.
- [ ] Provide date ranges, top pages, popular slugs, traffic sources and usage-event totals in the dashboard.
- [ ] Separate local/test traffic from production and confirm the configured events appear in the production dashboard.
- [ ] Verify copy, installation-command and download flows continue to work when analytics is unavailable or blocked.

## Verified baseline

The 17 November main consolidation passed the production build, type checking, copy checks, 63 selected unit tests, nine production browser smoke checks, bundle checks and deployment source-trace checks. The build was `EeBIpyaqj3uQguxTtyWn_`. This baseline does not close the pending release items above.
