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

Browser test: the local Chromium executable is still unavailable, but the isolated [GitHub-hosted Chromium verification run 53077404661](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077404661) completed successfully (2026-12-31 Eastern time). Pinned Playwright 1.66.1 installed Chrome for Testing 161.0.8219.4 on a standard ephemeral runner. All three viewports (1280×850 light, 390×844 light, 320×720 dark) passed heading/link accessible-name checks, keyboard skip/main navigation, minimum 44px tested link height, no horizontal overflow, no unexpected network requests and no page script errors. The response is generated with synthetic Access context and intercepted locally; no actual admin Worker or public website was loaded. This is automated browser evidence, not a fully manual visual, screen-reader, zoom or high-contrast accessibility audit. The candidate remains undeployed.

## Security holds and next development steps

- Preserve phase-9-private-admin-probe and LIVE_TEST_LOG.md as live evidence. Non-owner live test is blocked; do not waive it or add weak rules. The live probe stays unchanged.
- Complete manual visual, native zoom, real high-contrast and assistive-technology review beyond the passing hosted browser checks. Keep this candidate unmerged and undeployed pending owner sign-off and a consolidated authenticated verification session.
- Prepare only inert, synthetic content editing/preview designs; do not save actual drafts to a public repository. Future writes need an explicit structured schema, safe escaping, route/file allowlist, authenticated CSRF defenses, no offline cache, rate limits, redacted audits, PR diff and approval, branch protection, proven rollback and deployment monitoring.
- Design analytics as a separate least-privilege, server-side read-only integration with no analytics tracking on private pages. Do not connect any account, obtain credentials or incur charges before authorization.
- Any actual GitHub integration requires all required preceding security checks to pass and specific owner authorization. No direct publishing or Agent Lee.

The current candidate is source only; the public website and existing production probe remain untouched.

## Additional development checkpoint

An isolated, undeployed content proposal validator and inert before/after preview are in `content-workflow/`. The synthetic suite passed 35/35 tests. Nothing is connected to the Worker, private drafts, real repository content, or publishing. See `content-workflow/README.md` for limitations and gates.

The offline review-integrity simulation is now also in `content-workflow/`: 25/25 new checks passed. Combined local component tests: 96/96. Matching acknowledgements have no publishing or authorization capability; see the workflow README for remaining live gates.

The isolated aggregate Google Analytics report design is in `analytics/`. It builds bounded synthetic report plans and validates/labels fictional results, with no OAuth, property ID, network, tracking, persistence or live data. 45/45 component checks passed; combined local tests: 141/141. See the analytics README for authorization, cost and security gates. No deployment.

The source-only controlled release preflight and consolidated owner/rollback checklist are now in `release-preflight.test.mjs` and `RELEASE_CHECKLIST.md`. 20/20 probe-equivalence checks passed; combined local tests: 161/161. GitHub comparison before this checkpoint confirmed additions only inside Phase 9 folders. Live rollback, responsive browser testing and outstanding authentication/authorization gates remain unverified. Release decision: HOLD.


Latest development evidence: GitHub-hosted [offline validation (299/299)](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077135413) and the separately passing [synthetic browser validation](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077404661) are restricted to candidate-branch pushes only. They do not approve deployment, satisfy live authentication gates, or configure required main checks. Release HOLD remains in force.


## Extended hosted accessibility verification — 2027-01-01 (Eastern time)

GitHub-hosted [browser run 53120223690](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53120223690), commit `b7120c2f5714bbbb063f7c10277e6f8f522e9ec2`, job 164493565717, succeeded. The three original viewport cases passed again, and all seven new synthetic scenarios passed: desktop light/dark, 390px mobile light, 320px narrow dark, mobile/desktop with simulated 200% root text, and mobile with forced colors and reduced motion. All 14 links were identified by accessible name and tested with forward/reverse Tab navigation, visible focus outline and viewport presence; skip navigation and horizontal reflow checks passed. Pinned axe-core 4.14.1 reported zero violations in its selected WCAG A/AA-tagged automated rule set across all cases, 20 or 21 passing rules per case and no incomplete results in that run. No unexpected requests or page errors; no live Worker/public site access, credentials, scripts added to Worker, or CSP changes. Root font-size enlargement is not native browser zoom; forced-color emulation is not a real user's high-contrast environment. Automated checks do not establish WCAG conformance or substitute for manual visual, focus-obscuration, native zoom, device, and assistive-technology reviews. All live authentication, non-owner denial, revocation, rollback, and repository release-control gates remain subject to the existing checklist. Candidate-only read-only CI; no deployment, publishing, Agent Lee, or new account permissions. HOLD.


## Offline abuse prevention and redacted audit fixture — 2027-01-01 (Eastern time)

Added `content-workflow/abuse-control.mjs` and its 42-test synthetic suite; the local Node 24 suite passed 341/341. GitHub-hosted [offline verification 53121412861](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53121412861), commit `3ec8dfd28051ffc764078eddeea2cd1d07e52d48`, job 164497304406, independently confirmed **341/341 passed over nine required suites**, with explicit deployment/publishing HOLD. The isolated module demonstrates one shared owner budget (six synthetic preview reservations per rolling minute and 30 per rolling hour), denial on malformed/unverified input or backward clock, and bounded immutable audit records containing only fixed event codes and rounded fixture time. No identifiers, tokens, request body, URL, headers, draft text, or exception details are recorded. All results expressly disable authorization, GitHub integration and publishing. No Worker import, real request handling, state binding, storage, monitoring integration, or provider access added. The limits are provisional test values, not an approved production policy.

A process-local fixture is not a distributed rate limiter, tamper-proof audit trail, or durable replay store; separate instances intentionally do not share quota. A future approved implementation needs trusted server-side identity and time, atomic shared quota/replay state with fail-closed behavior on state failure, bounded retention and access/monitoring tests, generic 429/503 responses, and upstream abuse/quota protection for unauthenticated traffic. Review automatically captured provider logs for sensitive data before activating logging. Cloudflare's rate-limiting binding is approximate and scoped to individual locations, so it is not a strict global write-budget or replay defense. A single SQLite-backed Durable Object is a possible strongly consistent coordination option supported on Workers Free within quotas, contingent on a verified free plan, quota/cost review and separate approval; no binding or resource created. Sources checked 2027-01-01: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ ; https://developers.cloudflare.com/durable-objects/ ; https://developers.cloudflare.com/durable-objects/platform/pricing/ . All live and release security gates remain HOLD.
