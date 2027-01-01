# Read-only Google Analytics reporting design

**UNDEPLOYED — SYNTHETIC DATA ONLY.** This component is not imported by the Worker. It never authenticates, sends an API request, connects a Google account, records events, writes data, creates a Google Cloud project, adds a billing method, reads a real Analytics property or saves metrics. The existing davidbrake.me tracking, data stream, tags, Search Console, DNS, email and public GitHub Pages site are not modified.

## Proposed owner dashboard

Display only aggregated active users, sessions, and page/screen views for 7, 30 or 90 completed calendar days, with a property-timezone label and accessible daily table. Each report plan has fixed metrics and an exact canonical public host filter (davidbrake.me). This intentionally excludes private admin endpoints, www and alternate preview/GitHub hosts. Verify the host filter and property/stream association in authorized live testing; compare with equivalent filtered Google Analytics reports, not unfiltered property totals.

Two proposed GA4 Data API v1beta runReport requests per explicit refresh: one period summary without a date dimension, one per-day trend. A distinct active user can recur on several days, so period active-user counts come only from the dedicated summary, never by summing daily rows. Request specs are inert objects, not executed. No arbitrary filters, property selection, endpoints, metrics, date range or queries may be passed from a browser. The asOf date in this offline test is synthetic; a live server must derive completed dates using the verified property's time zone.

Response processing validates headers, integer counts, bounded rows, dates, duplicate rows and time zones. Missing dates stay unavailable, not zero. Explicit zero is preserved. Sampling, thresholding, grouping, schema restrictions, truncation and provider-reported empty reasons suppress figures and show fixed caution messages. Unexpected/truncated/mismatched reports fail closed. No raw response metadata, error payloads, URL query strings, page titles, per-user identity, demographics, location, IPs, revenues, visitor-level records or tracking identifiers are returned. HTML fragment is a synthetic demonstration with semantic headings, definition list, table caption, column/row headers and escaped text; no scripts/external assets or analytics tags. Real results must not be committed to any public branch.

## Verification

Node 24: `node --check report.mjs` and `node --test report.test.mjs` passed, **45/45** local component checks. All inputs and outputs are fictional. There is no successful live Google Analytics API check, GA property selection, full browser accessibility check, cost assessment or production deployment. Native object inputs here are test fixtures, not a hardened HTTP JSON parser.

## Integration requirements — do not activate yet

- Complete the existing private dashboard security hold and obtain owner approval specifically for analytics. If the security rule against "analytics in private admin" is interpreted to prohibit even read-only reporting, resolve that requirement explicitly before activation; no tracking or measurement scripts in any private page.
- Confirm the intended existing GA4 property and web stream, its standard/free status, the exact hostname filter (and compatibility of date + metrics + filter), and its timezone. Do not discover or enumerate unrelated accounts or properties.
- Use server-side read-only authorization: OAuth scope `https://www.googleapis.com/auth/analytics.readonly`; grant only Viewer access to the one verified property if a dedicated credential is necessary. No account-wide Admin or Editor permission. Any service identity or OAuth consent needs explicit approval; no credentials are created here. Keep any future tokens/keys only in managed Worker secret storage, never public repo, browser, URLs, logs or chat. Review cost and provider terms before creating any project or credential; do not enable billing, GA360 or any other paid service.
- Use a fresh server-verified owner identity, expected Access audience and hostname on every report; strict request size/shape, GET-only local route and exact preset choices subject to review. The official runReport provider request uses POST for **reading** reports; it is not a site write or publish operation. Pin the provider endpoint and property server-side. No third-party script, browser-side OAuth/token exposure, CORS, analytics of private admin usage or auto-polling.
- Query at most two bounded reports per explicit refresh. Subject to actual free quota/CPU validation, implement server-side rate limiting, concurrency protection and backoff, request timeout, safe error codes, redacted audit events and quota monitoring. Fail closed on quota exhaustion; do not upgrade. No offline caching of private report values. Do not treat an unverified prototype with no limiter as ready for real traffic.
- Verify privacy/data restrictions, missing-day treatment, timezone and date choices, exact provider response format, live report compatibility, access denial, no-store, free-plan operation, and public tracking continuity before activation. No GitHub write capability, direct publishing, or Agent Lee.

Official references checked December 31, 2026:
- GA4 Data API overview: https://developers.google.com/analytics/devguides/reporting/data/v1
- Metrics/dimensions: https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema
- runReport parameters and read-only scope: https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport
- Response limitations: https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/ResponseMetaData
- Quotas: https://developers.google.com/analytics/devguides/reporting/data/v1/quotas

Do not merge/deploy this branch or connect any provider as part of this development checkpoint.
