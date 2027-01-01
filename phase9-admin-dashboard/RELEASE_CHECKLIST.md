# Phase 9 — consolidated release and recovery checklist

**HOLD — source-only candidate, not approved for deployment or publishing.** Date 2026-12-31. Reuse the live evidence in the distinct `phase-9-private-admin-probe` branch's `phase9-admin-probe/LIVE_TEST_LOG.md`. No new owner tasks requested at this checkpoint. Ask for one consolidated, accessible signed-in session only when the owner is ready and essential checks cannot be completed independently. Do not ask for credentials, tokens, recovery codes, raw session headers, or account-wide API access.

## Independent preflight completed

- GitHub compare of current main vs phase-9-read-only-dashboard showed 34 commits ahead, 0 behind, and 16 added files, exclusively in phase9-admin-probe/ and phase9-admin-dashboard/ before this checkpoint. Main baseline 1d60893067522e22ef40f7041ac1485b039c8f50. Comparison against phase-9-private-admin-probe showed 16 commits ahead, 0 behind, and 12 additions, exclusively phase9-admin-dashboard/. The deployed probe source in its branch is not modified. This verifies Git branch isolation only; it does not independently prove live DNS/email/SEO/analytics settings.
- 141/141 prior candidate component tests passed. New `release-preflight.test.mjs`: 20/20 passed, on the local source with synthetic Access context. Auth/response logic after the page constant is byte-identical to the original probe, and the only intended security-header difference is the exact hash for the static inline stylesheet. Both versions return the same denial/status/header behavior on the tested cases. This is an offline behavioral comparison, not a live rollback test.
- The analytics and review modules are unconnected, offline-only, and cannot authorize writes, load credentials or fetch provider data. No installable private PWA, actual editor, persistence, deployment pipeline or new service added.

## Gate status

| Requirement | Evidence/status | Required before proceeding |
|---|---|---|
| Free plans | Zero Trust Free screenshot; owner-confirmed Workers Free. Provider free limits documented. | Recheck plan/billing only if changing service or adding integration; stop on charge/upgrade or unclear terms. Abuse and quota controls required before sensitive operations. |
| Isolated private origin | Worker has its workers.dev hostname, protected all traffic; disabled previews shown previously. Public homepage loaded independently. | Confirm current Domains/Security configuration and no alternate endpoints during consolidated session; do not change public DNS or mail. |
| Owner-only MFA | Exact-email Allow policy screenshot; owner-reported MFA and successful probe; owner-reported Allowed log. | Verify recovery method available and factor-specific log details if exposed, without copying secrets. |
| Anonymous denial | Live independent Cloud Browser login gate observed. | Recheck after any candidate rollout. |
| Authenticated non-owner denial | **BLOCKED** — owner has no separate controlled identity; local mock denial passed. | Leave blocked. No broad policy, new grant, invented evidence, or credentials from others. Legitimate controlled test identity needed before full security acceptance or GitHub integration. |
| Expiry/logout | Owner-reported successful 35-minute reauth, logout and subsequent login gate. | Avoid repeating earlier tests unless configuration/version changes. Administrative revocation and recovery remain outstanding. |
| HTTP controls | Live owner-reported path/query denial; local unauthorized and write-method denial, headers, CSP checks passed. | Verify authenticated HTTP status/method rejection and actual headers/cookie flags in a signed-in session. Never capture cookie/token values. |
| Offline/cache | Owner screenshot showed offline reload error; local candidate sets no-store. | Check history/back behavior; do not assume already displayed page vanishes offline. No confidential data in either version. |
| Accessibility | Static semantic structure and contrast tested; hosted Chromium suite passed all three tested viewport/theme, keyboard, touch-height and overflow checks. | Extended synthetic keyboard, 200% root text, forced-color and axe checks also passed (2027-01-01 evidence below). Manual visual, native zoom, real high-contrast, assistive-tech and live deployment verification still required; not a full WCAG audit. |
| Rollback/monitoring | Source-equivalence test passed; recovery runbook below prepared. | Identify exact previously deployed known-good protected probe version and authorized rollback rehearsal; no live rehearsal attempted. Confirm monitoring and public live smoke check after rollout or rollback. |
| Future edits and PRs | Synthetic schema, preview, review fingerprint and revision-mismatch safeguards. | No real publishing approval, CSRF/replay control, repository App, branch protection, exact diff/PR validation, rollback or deployment monitoring yet. Require all security gates and specific approval. |
| Analytics | Synthetic aggregate report plan only. | Resolve policy interpretation, property-only read authorization, quota/cost checks, real report verification; no private tracking. |
| Agent Lee | Disabled. | Remain disabled until explicitly approved in a separate project stage. |

Do not treat local simulations, old screenshot settings, or plans as new live acceptance. No requirement is waived.

## Single future owner session (only with owner agreement)

1. Start at existing signed-in Cloudflare dashboard; don't reopen onboarding or repeat already documented checks. Review the single probe's Domains, Security policy and Deployments; record only safe observations (preview disabled, All traffic, exact Allow policy, current known-good version identified). Verify free plans/recovery, no raw log/session data.
2. If owner agrees, use a currently authenticated probe tab and its dedicated Access application only: Revoke existing tokens. Return to probe after provider propagation; record whether access requires a new session/MFA. Do not revoke other applications or delete users/devices, and do not disable MFA. Inspect expected headers and cookie flags with authenticated browser tools without collecting token values. Verify attempted inert POST/PUT/PATCH/DELETE cannot perform any action and returns expected denial; no other host, actual data, or real write.
3. Note history/back behavior, preview/alternate-route settings and recent Allowed event. If the owner has no controlled second identity, explicitly retain BLOCKED for authenticated non-owner test. Recovery credentials stay exclusively with owner. If cloud authenticated control is unavailable, do not force more individual manual actions; consolidate into the same future session or pause that gate.
4. Record outcomes, remaining blockers and go/no-go decision. **This is not authorization to deploy.** Candidate visual testing, live gate review and explicit owner release authorization are separate prerequisites. No connected account credentials or paid resources.

## Controlled rollout and emergency rollback — future only

- No rollout until required evidence and owner approval. Preserve the original probe branch and known-good source. Verify the exact previous production version in the single Worker Deployments pane, and that it is available for rollback; code retained in GitHub is a recovery reference, not proof of provider-side current version identity.
- If approved, change only the isolated Worker code to the reviewed single-file read-only dashboard candidate. No binding changes, routes on davidbrake.me, DNS, email, redirects, Pages, branch merges, GitHub App, extra services, analytics integration or previews. Keep All traffic protection, allowlist, MFA, existing runtime settings and preview disablement. Never create a public preview to test.
- Verify anonymous gate, actual owner MFA/dashboard, unauthorized routes/methods, headers, logout, and public site. Stop on any unexpected behavior, accidental exposure, charge, or configuration drift. Record outcomes without credentials.
- If rollback necessary and authorized, Cloudflare dashboard Workers & Pages → exact probe Worker → Deployments → three-dot menu of the verified previous known-good protected probe version → Rollback. Review target before confirming; select no other service. The provider creates a deployment with that version at all traffic; propagation may take time. Verify Access protection, routes, environment settings and preview disablement separately, because a code/version rollback is not proof that those settings are restored. No new production bindings are used in this candidate.
- If an actual security issue demands isolation, keep Access protection in place and disable only this Worker's route and previews under its Domains settings as explicitly authorized; do not disable Access, touch public DNS or delete account/domain/Worker as a shortcut. Verify the public GitHub Pages site still opens. Re-enable the isolated endpoint only after incident review and owner approval.
- If prior Worker version is no longer retained, an authorized recovery deployment can use the immutable known-good probe source after checking configuration and current security requirements. Never restore an unprotected initial Hello World version. Do not use rollback to grant additional access.
- If future publishing changes exist, code rollback is separate from website content rollback: use an explicitly reviewed revert PR of the exact published change, required checks, deployment verification and owner approval. No force-push, direct main edits or automatic publishing.

Provider docs checked on 2026-12-31:
- https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- https://developers.cloudflare.com/changelog/post/2026-05-14-domains-tab/
- https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/

**Current release decision: HOLD.** No live rollback performed, no credentials created, no owner involvement requested now.


## Further owner-approved revocation attempt — 2026-12-31

Owner specifically approved revoking only the private probe application's active sessions to test forced reauthentication. Cloud Browser reached the Cloudflare account sign-in screen after approved human verification, but the sign-in form returned a verification error. One recovery reload did not resolve the sign-in verification error; the selected sign-in method could not advance to an authenticated dashboard. No configuration change or session revocation was performed. Directory review did not identify an appropriate dedicated connector with the required revocation capability; no new connector or permissions granted. Administrative revocation remains **NOT TESTED / BLOCKED** by dashboard access, separate from previous successful owner-reported logout and expiry tests. Overall release decision remains HOLD. No credentials, verification codes or token values recorded.


## Additional development-only evidence — 2026-12-31

A standalone synthetic CSRF/replay fixture was added under content-workflow/; 45/45 tests passed, including generic denial, exact synthetic preview origin/method/path, missing/mismatched proofs, session binding, expiry and single-process replay. Combined six local suites: 206/206 passed. The fixture has no live route, no production token issuance, no real session validation, no distributed storage, no write permission and no provider access. Live CSRF and distributed replay controls remain unimplemented/untested; no security gate is waived. At this checkpoint GitHub comparison still showed main baseline 1d60893067522e22ef40f7041ac1485b039c8f50 and candidate-only additions within the isolated directories. Local Worker, proposal, review, CSRF and analytics test/source blob hashes matched the candidate branch. Candidate remains undeployed; revocation and non-owner authorization gates remain blocked. HOLD.


## Further offline request-validation evidence — 2026-12-31

A narrow, bounded UTF-8 proposal parser and synthetic preview adapter passed 60/60 new local tests, including duplicate decoded keys, malformed UTF-8/JSON, maximum size, disallowed shapes, and existing schema/escape checks. The combined seven test suites passed 266/266. No real HTTP endpoint, server-side request-body streaming, identity, CSRF state, credentials, session revocation, provider action, or publishing capability was implemented by this checkpoint. This parser does not satisfy a live acceptance gate. The previously blocked browser rendering, administrative revocation and live non-owner authorization remain outstanding; overall release decision remains HOLD. Agent Lee and actual publishing remain disabled.


## Repository release controls — live read-only assessment, 2026-12-31

GitHub repository metadata confirmed public visibility, default branch main and auto-merge disabled. The Cloud Browser's public GitHub API inspection returned no active rules for main and `protected: false` with no required checks; connector returned no combined status checks or push workflow runs for the checked baseline and candidate commit. This is limited point-in-time evidence, not a statement that all workflows are absent. The branch gate is **NOT SATISFIED**. See [REPOSITORY_RELEASE_CONTROLS.md](REPOSITORY_RELEASE_CONTROLS.md) for the proposed free-tier, single-owner, no-bypass PR/check rollout and its independent-review limitation. No rule, workflow, permission, main commit or deployment changed. Do not activate production GitHub integration or publishing. HOLD.


## Offline CI entry-point preparation — 2026-12-31

Added `run-offline-checks.mjs` in the isolated development branch. The one-command run passed **299/299** across eight suites (266 candidate/preflight tests plus the original 33 probe tests). Verified all 15 local input Git blob hashes against the candidate branch. Three intentional temporary negative fixtures proved the runner exits nonzero for missing, skipped/incomplete, and failed suites. This is a local CI-ready command, not a GitHub-hosted status check, not an enforcement boundary, and not live acceptance. The local browser suite remains outside this command; outstanding live authorization, revocation, distributed controls and branch protection remain blocked. No workflow, protection rule, new permission, paid service, direct publishing, or deployment activated. HOLD.


## GitHub-hosted offline validation trial — 2026-12-31 (Eastern time)

Actual branch-only read-only GitHub Actions run [53077135413](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077135413) succeeded on workflow commit `767225b11bcca19e52b3016e4bf85c19a0dc0ca4`. Job logs independently confirmed eight suites, **299/299** passing, Node 24.22.3, and explicit live-security HOLD. The workflow uses pinned official actions, read-only contents, standard public-repository runner, no secrets/caching/publishing/deploying. Only the exact candidate-branch push trigger is enabled. It is not a required status check, public-site workflow, or live security test. Main baseline unchanged; candidate-only additions include exactly one dedicated workflow plus the development directories. Branch protection, browser rendering, live non-owner denial and revocation remain unsatisfied. No credentials or new account permissions added. Agent Lee and publishing remain disabled. HOLD.


## Hosted synthetic browser verification — 2026-12-31 (Eastern time)

GitHub Actions run [53077404661](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53077404661) completed successfully on isolated workflow commit `35da9814b60cd307ad4ee55d7743ebfef6be6bde`; job 164358915807. Pinned Playwright 1.66.1 and Chrome for Testing 161.0.8219.4 installed in an ephemeral standard Ubuntu 24.04 public-repository runner. Job logs explicitly confirmed three viewport cases: 1280×850 light, 390×844 light, and 320×720 dark, with no horizontal overflow, accessible names, keyboard skip/navigation, tested minimum touch-height, no unexpected requests, and no page errors. Earlier local Chromium executable absence remains a local limitation, but the hosted browser test is now verified. The test intercepts synthetic Worker output and never authenticates against Cloudflare or contacts the live site. Manual visual, zoom, forced-color, screen-reader and live production reviews remain outstanding. Separate branch-only workflow uses read-only contents, pinned official Actions, no credential persistence, no cache/artifact uploads, no deploy or merge; no new paid service. Main and public site unchanged. The existing 299/299 automated component test result remains distinct. No security gate waived; revocation, authenticated non-owner denial, branch protection and full release acceptance remain blocked. HOLD.


## Extended hosted accessibility verification — 2027-01-01 (Eastern time)

GitHub-hosted [browser run 53120223690](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53120223690), commit `b7120c2f5714bbbb063f7c10277e6f8f522e9ec2`, job 164493565717, succeeded. The three original viewport cases passed again, and all seven new synthetic scenarios passed: desktop light/dark, 390px mobile light, 320px narrow dark, mobile/desktop with simulated 200% root text, and mobile with forced colors and reduced motion. All 14 links were identified by accessible name and tested with forward/reverse Tab navigation, visible focus outline and viewport presence; skip navigation and horizontal reflow checks passed. Pinned axe-core 4.14.1 reported zero violations in its selected WCAG A/AA-tagged automated rule set across all cases, 20 or 21 passing rules per case and no incomplete results in that run. No unexpected requests or page errors; no live Worker/public site access, credentials, scripts added to Worker, or CSP changes. Root font-size enlargement is not native browser zoom; forced-color emulation is not a real user's high-contrast environment. Automated checks do not establish WCAG conformance or substitute for manual visual, focus-obscuration, native zoom, device, and assistive-technology reviews. All live authentication, non-owner denial, revocation, rollback, and repository release-control gates remain subject to the existing checklist. Candidate-only read-only CI; no deployment, publishing, Agent Lee, or new account permissions. HOLD.
