# Offline content proposal prototype

**Not deployed, not connected to Worker or GitHub, and not an editor.** All tests use artificial text and revision IDs. Never put real private drafts into this public repository, its branches, issues, PRs, test fixtures, logs, or screenshots.

## Current behavior

A proposal identifies one known public page by an allowlisted logical ID, the conceptual introduction section, a claimed 40-character Git blob SHA, the original text and proposed text (schema version 1). The path comes exclusively from the static map and cannot be supplied or altered by the user. The prototype is deliberately narrow: only plain text, non-empty, maximum 2,000 Unicode code points/8,000 UTF-8 bytes per field, no raw markup, URL-like schemes, control/bidirectional override characters, malformed Unicode or identical replacement. It accepts reasonable Unicode, quotes, ampersands and newlines. Future rich links require a separate typed URL validation design; no generic HTML input.

`createPreview` produces a frozen before/after data object and an escaped HTML text-node fragment. It does not mutate a document or perform network or filesystem operations. It always labels the revision unverified and publishing disabled. No render of real drafts is included in source. Never insert proposal text into attributes, script, style or hyperlink contexts; future browser rendering should use textContent and no third-party scripts.

`validateFixtureJson` is a bounded synthetic fixture helper, not a wire-protocol validator. Native JSON parsing does not reject repeated keys. A future request parser must reject duplicate keys and enforce canonical input and request body limits before validation. Do not expose this helper in an HTTP API.

## Local evidence

`node --check proposal.mjs` and `node --test proposal.test.mjs` passed on Node 24, **35/35**. These are pure component tests, not live application tests, GitHub integration tests, or complete XSS/CSRF verification. No test contacts a provider.

## Gates before implementing real changes

1. All live authentication/authorization and session gates in docs/ADMIN_SECURITY.md and the probe live log must pass; no bypass or broad policies. Obtain owner approval.
2. Map each accepted logical page/section to a specific reviewed content node. No generic regex replacement, path input, arbitrary HTML uploads, or direct main mutation. A trusted server read must verify the current repository and actual target section and confirm original text and blob SHA; a claimed SHA from the browser is not proof.
3. Use a well-defined bounded request parser and validated schema, true server-side identity, CSRF token/origin validation, rate limits, redacted logs and non-cacheable responses. Treat preview as inert private text, not a publishing authorization.
4. Only after those gates, and an explicit separate authorization, design a least-privilege GitHub App for this one repository, short-lived server-side installation credentials and a proposal branch/PR workflow. If revision changes, stop and regenerate review; show before/after and exact diff, never commit direct to main or auto-merge.
5. Require owner approval of the exact PR and required checks; document rollback and verify deployment. Do not place confidential drafts into public repo branches or PRs. Provide a distinct workflow for private drafts in approved private storage if needed.
6. Agent Lee, direct publishing, secrets, persistent storage, external analytics and all paid services remain disabled. This module is not imported by the Worker or linked from the dashboard.

The candidate dashboard remains unchanged; this is development-only source on the unmerged branch.

## Offline review-integrity simulation

`review.mjs` builds a deterministic SHA-256 fingerprint over the ordered validated proposal, mapped page path, section, claimed blob SHA and before/after text. A synthetic snapshot must match the target, revision and original text. A matching synthetic acknowledgement is rechecked against a fresh synthetic snapshot; any changed target, revision or text invalidates it. All results, including successful matches, explicitly disable publishing, GitHub integration and authorization. A fingerprint is not authentication, an approval credential, proof of a real repository revision, or evidence of a user's consent. Do not store fingerprints or content from real private drafts in the public repository.

The module imports no provider SDK, has no network or write operation, and is not imported by the dashboard. `node --test review.test.mjs` passed 25/25 synthetic tests; combined dashboard, proposal and review unit suites passed 96/96. Browser and other live tests remain pending.

Before real PR creation, implement trusted revision retrieval, exact structured section mapping, full patch/diff review, a server-side one-time approval bound to the authenticated owner, request/resource IDs and current commit, CSRF protection, expiry and durable replay prevention, explicit PR submission, branch protection and rollback. The offline simulation cannot enforce real identity or replay prevention, does not create a patch, and must never be used as an authorization function.


## Offline CSRF and replay fixture — 2026-12-31

Added `csrf-simulation.mjs` and `csrf-simulation.test.mjs`. These are deliberately unconnected to HTTP handlers, Cloudflare, GitHub, the live probe and the static dashboard. They model a single synthetic, short-lived, session-bound, one-use proof only on one artificial preview endpoint. A matching proof never grants authorization, enables publishing or produces a write. The current live probe still denies POST and other writes. All fixture identifiers/tokens are artificial and are not credentials.

The harness rejects incorrect methods, routes, origin, Fetch Metadata and content type; missing, malformed, duplicate or mismatched proof; an unverified/mismatched or expired synthetic owner session; an expired, future-issued or overlong proof; and repeated use. Only generic immutable result codes are returned, with no request details or proof values. A synchronous one-time consume demonstration applies only to the single local process, not to separate Worker requests. The harness does not read or validate an actual body, verify real owner identity, issue production tokens, inspect cookies, implement distributed state, or authorize publishing.

`node --test content-workflow/csrf-simulation.test.mjs`: **45/45 passed** on Node 24. Combined six offline suites (dashboard Worker, content proposal, review, CSRF simulation, analytics, release preflight): **206/206 passed**. These results are distinct from live CSRF, authorization, browser, and rollback tests. No live routes, policy, DNS, email, SEO or analytics configuration were changed.

Before any real write/preview endpoint: verify all authentication gates and obtain separate approval; establish exact-origin and session binding from trusted managed Access context, issue cryptographically unpredictable proofs with appropriate expiry, validate actual cookie attributes and body-size/duplicate-key rules, atomically consume proofs across distributed requests using a reviewed free-tier-compatible service, apply abuse limits and redacted audit logging, and fail closed on unavailable state. Review actual deployment/browser behavior, concurrency/retry semantics, token handling, cross-origin/form/worker behavior, and exact proposal/diff approval. Do not deploy this fixture or use its constants as production configuration. No storage or billing service has been activated.


## Strict structured-body prototype — 2026-12-31

Added `strict-proposal-json.mjs` and `strict-proposal-json.test.mjs` as an offline alternative to the original fixture JSON helper. This deliberately narrow parser accepts at most 22,000 bytes of well-formed UTF-8, a single flat JSON object with exactly the six proposal fields, string values except for the literal numeric schema version 1, and unique decoded field names. It rejects duplicate keys (including Unicode-escaped aliases), unknown fields, malformed UTF-8/JSON, BOMs, nesting, extra content, numeric schema alternatives and non-JSON whitespace. The parsed object has a null prototype before existing proposal validation; native JSON parsing is used only to decode a single string token, not an entire ambiguous object. The existing plain-text validation and escaping still apply.

The result is immutable and explicitly cannot authorize, connect to GitHub or publish. The optional preview composes with existing synthetic validation and escaping, and the parser can provide input for the existing synthetic review fixture. No real data, credentials, HTTP route, Worker import, or storage was added.

`node --test content-workflow/strict-proposal-json.test.mjs`: **60/60 passed**. Combined seven local suites: **266/266 passed**. This is source-only development evidence. The older `validateFixtureJson` helper remains unchanged and must not be exposed as a wire protocol. A production handler must enforce streaming body limits before buffering, content type/encoding, real identity, CSRF, distributed replay/rate control, redacted errors and audit logging; review parser behavior in its actual HTTP runtime. Do not deploy or use a fixture to satisfy live security gates.


## Offline abuse prevention and redacted audit fixture — 2027-01-01 (Eastern time)

Added `content-workflow/abuse-control.mjs` and its 42-test synthetic suite; the local Node 24 suite passed 341/341. GitHub-hosted [offline verification 53121412861](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53121412861), commit `3ec8dfd28051ffc764078eddeea2cd1d07e52d48`, job 164497304406, independently confirmed **341/341 passed over nine required suites**, with explicit deployment/publishing HOLD. The isolated module demonstrates one shared owner budget (six synthetic preview reservations per rolling minute and 30 per rolling hour), denial on malformed/unverified input or backward clock, and bounded immutable audit records containing only fixed event codes and rounded fixture time. No identifiers, tokens, request body, URL, headers, draft text, or exception details are recorded. All results expressly disable authorization, GitHub integration and publishing. No Worker import, real request handling, state binding, storage, monitoring integration, or provider access added. The limits are provisional test values, not an approved production policy.

A process-local fixture is not a distributed rate limiter, tamper-proof audit trail, or durable replay store; separate instances intentionally do not share quota. A future approved implementation needs trusted server-side identity and time, atomic shared quota/replay state with fail-closed behavior on state failure, bounded retention and access/monitoring tests, generic 429/503 responses, and upstream abuse/quota protection for unauthenticated traffic. Review automatically captured provider logs for sensitive data before activating logging. Cloudflare's rate-limiting binding is approximate and scoped to individual locations, so it is not a strict global write-budget or replay defense. A single SQLite-backed Durable Object is a possible strongly consistent coordination option supported on Workers Free within quotas, contingent on a verified free plan, quota/cost review and separate approval; no binding or resource created. Sources checked 2027-01-01: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ ; https://developers.cloudflare.com/durable-objects/ ; https://developers.cloudflare.com/durable-objects/platform/pricing/ . All live and release security gates remain HOLD.
