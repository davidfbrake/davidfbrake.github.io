# Read-only administrative dashboard candidate

Status: **UNDEPLOYED / development branch only**, 2026-12-31. This is not a change to the live Cloudflare authentication probe or the public GitHub Pages website. No private data, user identifiers, secrets, analytics credentials or GitHub App credentials belong in this branch. Do not deploy or merge as part of this development checkpoint.

## What this candidate does

- Presents a responsive cream/burgundy interface with a system dark-mode fallback, semantic headings, keyboard skip link, visible focus, underlined public page links and a sign-out link. It uses no external fonts, scripts or assets.
- Displays a static, authenticated status plus public portfolio navigation. It never fetches site contents, analytics or GitHub data. The public links are navigation only.
- Retains the tested probe's managed Access context, exact audience/owner checks, exact HTTPS hostname, GET/HEAD-only restriction, root-only route, deny-by-default responses, no-store, anti-framing and no-index headers. The only new CSP permission is an exact SHA-256 hash of the static embedded stylesheet.
- Has no forms, scripts, APIs, service workers, storage, editing, draft saving, credentials, tokens, write endpoints, or Agent Lee. This is a dashboard foundation, not an installable private PWA yet. No automatic deployment or paid product is added.

## Test evidence

Node 24: `node --check worker.mjs` and `node --test worker.test.mjs` passed, 36/36. These are local managed-Access simulations, not Cloudflare authentication or production tests. The suite includes CSS hash verification, navigation allowlist, authorization, method and query rejection, static non-reflecting content, and security headers.

Static palette calculations: key text/background pairs in both themes have contrast ratios from 6.86:1 to 15.09:1. This is not a complete accessibility audit.

Browser test: `node browser.test.mjs` is prepared for local Playwright with Chromium. It intercepts the synthetic test origin and does not contact Cloudflare. It checks 1280px and 390px light mode, 320px dark mode, keyboard skip/navigation, visible touch target sizes, overflow, and unexpected network calls. **Not executed successfully:** Chromium wrapper exists in the development environment but the executable is unavailable. Run with locally installed Playwright Chromium (or set CHROMIUM_PATH to a working browser). Do not claim responsive or keyboard verification until it passes; visually inspect at desktop and mobile sizes and test zoom, high contrast, assistive technology, and focus order.

## Security holds and next development steps

- Preserve phase-9-private-admin-probe and LIVE_TEST_LOG.md as live evidence. Non-owner live test is blocked; do not waive it or add weak rules. The live probe stays unchanged.
- Complete local browser/visual review. Keep this candidate unmerged and undeployed pending owner sign-off and a consolidated authenticated verification session.
- Prepare only inert, synthetic content editing/preview designs; do not save actual drafts to a public repository. Future writes need an explicit structured schema, safe escaping, route/file allowlist, authenticated CSRF defenses, no offline cache, rate limits, redacted audits, PR diff and approval, branch protection, proven rollback and deployment monitoring.
- Design analytics as a separate least-privilege, server-side read-only integration with no analytics tracking on private pages. Do not connect any account, obtain credentials or incur charges before authorization.
- Any actual GitHub integration requires all required preceding security checks to pass and specific owner authorization. No direct publishing or Agent Lee.

The current candidate is source only; the public website and existing production probe remain untouched.

## Additional development checkpoint

An isolated, undeployed content proposal validator and inert before/after preview are in `content-workflow/`. The synthetic suite passed 35/35 tests. Nothing is connected to the Worker, private drafts, real repository content, or publishing. See `content-workflow/README.md` for limitations and gates.

The offline review-integrity simulation is now also in `content-workflow/`: 25/25 new checks passed. Combined local component tests: 96/96. Matching acknowledgements have no publishing or authorization capability; see the workflow README for remaining live gates.

The isolated aggregate Google Analytics report design is in `analytics/`. It builds bounded synthetic report plans and validates/labels fictional results, with no OAuth, property ID, network, tracking, persistence or live data. 45/45 component checks passed; combined local tests: 141/141. See the analytics README for authorization, cost and security gates. No deployment.

The source-only controlled release preflight and consolidated owner/rollback checklist are now in `release-preflight.test.mjs` and `RELEASE_CHECKLIST.md`. 20/20 probe-equivalence checks passed; combined local tests: 161/161. GitHub comparison before this checkpoint confirmed additions only inside Phase 9 folders. Live rollback, responsive browser testing and outstanding authentication/authorization gates remain unverified. Release decision: HOLD.
