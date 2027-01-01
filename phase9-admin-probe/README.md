# Phase 9 — private administrative PWA authentication probe

Read-only probe deployed by owner; checkpoint updated 2026-12-31. This branch is intentionally unmerged. Do not connect it to GitHub Pages or auto-deploy it. Do not configure GitHub integration, publishing, private drafts or Agent Lee. No secrets or owner identifiers belong here.

## Scope and prerequisites

The public GitHub Pages site, DNS, email, SEO, analytics, and public PWA/service worker remain untouched. The proposed Worker name is `davidbrake-admin-probe`; use its isolated `workers.dev` hostname (no custom domain). Confirm Workers Free and Zero Trust Free in the signed-in Cloudflare dashboard before creating anything; stop on a price, paid trial, or uncertain billing. Zero Trust free onboarding may ask the owner for payment details; the owner alone decides whether to proceed after checking the disclosed $0 plan. Existing account 2FA is not equivalent to application MFA.

## Dashboard setup (owner executes directly; no credentials shared)

1. Open Cloudflare dashboard, select the existing correct account, then Zero Trust. If onboarding is needed, choose an available team name (for example `davidbrake-admin`); choose Free only. Do not onboard or migrate `davidbrake.me` or modify any DNS. Verify that Zero Trust is active and Free.
2. In Workers & Pages, create a standalone Worker using the editor and the Free plan, without a GitHub connection. Prefer an unpublished draft or the deny-by-default code in `worker.mjs`; if the dashboard requires initial deployment of a harmless Hello World template, do not put any data or secrets into it. Replace the starter with the probe as soon as possible. No custom domain, route, service binding, KV, database, static assets, cron, preview URL or extra integration. Disable preview URLs and check that there is no alternate route. The probe denies all access until its three bindings and managed Access context match.
3. Open the new Worker > Access > Protect this Worker behind Access > All traffic. Use only a dedicated allow policy for the exact owner's email; if the quick setup offers only account membership or email domain, do not use those as the final policy. Create the exact-email policy in Zero Trust > Access controls > Policies and select it, or edit the generated application before setting the probe bindings. No Everyone, domain-wide, bypass, service-auth, service-token, or other allow policy. Do not change account-wide Worker protection or other Access applications.
4. Inspect the dedicated Access application > Edit > Authentication > MFA. Require application MFA (prefer security key/biometric/passkey as available, established owner recovery; authenticator app if necessary). Set MFA to require every login where available and policy session duration to 30 minutes. Check for overrides and recovery; never disable or modify account 2FA. Do not weaken policy if a setting is unavailable; stop for review. Verify the application covers production and previews (previews also disabled).
5. In the application's Additional settings, copy its Application Audience (AUD) tag directly into Worker Settings > Variables and Secrets as `ACCESS_AUD`. Add `ADMIN_HOSTNAME` (the exact production hostname only, no scheme/slash) and `OWNER_EMAIL` (the exact private owner email, preferably secret storage). Set these values in Cloudflare, never GitHub, chat, screenshots or the source. Cloudflare account credentials, API keys, GitHub tokens and Access JWTs are not needed for the probe. Deploy only this read-only code if not already deployed. Use no paid service. Verify settings before activation.
6. Sign in to the isolated Worker endpoint using the exact allowed identity and the required MFA. A successful result says “Owner authorization passed.” It does not expose identity or content. If missing configuration or a mismatch occurs, the Worker must deny access. Do not relax the gate to troubleshoot. Inspect the Access application/Worker settings instead.

## Local tests (executed Dec 31, 2026)

Run `node --test worker.test.mjs` and `node --check worker.mjs` from this directory with modern Node. Result: 33 passed; zero failed; syntax check passed (original 24 plus 9 additional checks). These are simulated managed Access invocations, not live provider tests. They check owner success, wrong/missing owner/audience, forged headers, identity lookup failure, config validity, exact HTTPS host, previews, method restrictions, path/query denial, no-store and key HTTP headers, no token/identity exposure, no cookies/CORS and HEAD behavior.

## Live acceptance checklist (see LIVE_TEST_LOG.md for evidence)

Completed portions are documented in that log. The checklist below describes gate requirements as a whole, not individual test outcomes. No further individual owner tasks are requested at this checkpoint; consolidate unavoidable signed-in checks into a later session.

- [ ] Workers & Zero Trust confirmed Free; no billing changes or paid dependencies.
- [ ] Exact isolated Worker hostname confirmed, public DNS/email/hosting/SEO/analytics unchanged; no preview/public bypass or other routes.
- [ ] Anonymous access redirected to sign-in or denied, never sees probe (private/incognito browser; no owner session).
- [ ] Valid owner completes MFA and sees probe; exact allow policy only, no bypass rules, confirm application MFA—not just dashboard 2FA.
- [ ] Legitimate non-owner (controlled test identity, no credentials or account sharing) denied; never add a broad allow rule for testing. If no second authorized test account, record live non-owner test as blocked, not passed.
- [ ] Access session expiry (30 minutes), sign-out and revocation actually prevent new requests. Verify recovery without exposing recovery codes.
- [ ] Verify actual HTTPS, CSP including frame-ancestors, no-store, nosniff, no-referrer, noindex, anti-framing; note edge-generated login responses can have different headers. Check Access cookie flags and session behavior using browser developer tools without copying cookie values.
- [ ] Verify spoofed identity-header and unauthenticated route requests denied. Check preview and alternative route disabled. Authenticated POST/PUT/PATCH/DELETE are rejected; no CORS, no reflected inputs/scripts, no GitHub calls.
- [ ] Test reload/back/offline with browser network disabled; no private data or credentials cached; no private service worker or persistent local data. (Probe has no sensitive payload even if browser restores a previously displayed page.)
- [ ] Verify Access logs include expected authentication events without copying identifiers, tokens or other secrets; confirm free retention and audit process. Rate limits and abuse response remain a required gate before sensitive operations.
- [ ] Verify rollback: disable this one Worker's routes or restore deny-only deployment; public site remains unaffected. Verify public website hosting, SEO, analytics and email behavior independently.
- [ ] Record individual results with observed evidence, not assumptions. Retest after any policy, route, account or deployment change.

## Security hold

This probe has no credentials, user-supplied rendering, editable content, third-party scripts, or publishing endpoints. CSRF is not a write risk for this probe, but independent CSRF defenses, structured validation, short-lived server-side GitHub App credentials, repository-specific least privilege, rate limits, audit/redaction, secure session controls, branch protection, review/diff, explicit PR approval, deployment monitoring and rollback must all be designed and tested before any write integration. A successful owner login is not sufficient authorization to enable publishing. Agent Lee remains disabled. Treat any unexpected response or incomplete live check as a failed or pending gate. Do not merge this branch or add the probe to the public PWA.

## Provider references

- https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/learning-paths/secure-internet-traffic/initial-setup/create-zero-trust-org/
- https://developers.cloudflare.com/cloudflare-one/access-controls/policies/mfa-requirements/
- https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
