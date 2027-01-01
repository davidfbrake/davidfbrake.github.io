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
