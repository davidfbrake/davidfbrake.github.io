# Phase 9 live security evidence

Date: 2026-12-31 (America/New_York). Read-only probe only. Evidence is deliberately limited to non-secret settings, observations, and user reports; do not commit identities, credentials, URLs carrying tokens, session material, or raw screenshots.

| Check | Result | Evidence |
|---|---|---|
| Local simulated authorization and security-header tests | PASS (local only) | 24/24 Node tests; syntax check passed; see worker.test.mjs. |
| Zero Trust plan | Confirmed Free | Owner activated the $0 plan; account overview screenshot displayed Zero Trust Free. Checkout terms permit charges beyond free allowances; no guaranteed spending cap established. |
| Worker service | Created | Owner's dashboard screenshot shows isolated Worker with a workers.dev origin and no extra service bindings; no custom public domain was configured in the guided steps. Workers plan still needs explicit account-plan verification. |
| Owner allow policy | Observed configured | Screenshot showed only one exact email Include rule, Allow action, Worker scope All traffic. No bypass shown. |
| Preview URLs | Observed disabled | Worker Security screenshot showed previews disabled and protected scope All traffic. |
| Owner policy session and MFA | Observed configured; live challenge owner-reported | 30-minute policy session selected; custom biometrics and authenticator application methods selected, MFA on every login. Owner configured organization allowed methods and separate owner-only App Launcher enrollment policy; the owner subsequently confirmed that a second-factor authentication prompt occurred before the probe displayed success. Exact method and independent Access log verification remain pending. |
| Read-only probe and runtime settings | Owner-operated | Owner pasted the tested 56-line module (visible tail matched) and proceeded through deployment and three production variables. Values not recorded; successful owner result supports effective configuration. |
| Anonymous root access before and after probe deployment | PASS (observed in independent cloud browser) | Direct HTTPS root navigation redirected to Cloudflare Access sign-in instead of serving Worker content; no credentials supplied. Retested after owner reported success. This is an edge-gate test, not a non-owner authenticated test. |
| Valid owner authorization | PASS (owner-reported) | Owner reported “Authorization passed” after navigating directly to the root without tracking/query parameters. This is user-reported live evidence, not independently observed authenticated browser evidence. |
| Public homepage smoke test | PASS (observed) | Public HTTPS homepage loaded at the expected origin with its professional portfolio title; no Access sign-in redirect. |
| Unauthorized route | PASS (owner-reported, local tests also passed) | After being instructed to visit the exact protected origin's /security-test path, owner reported “Not found.” This is a live user-reported response, not an independently captured HTTP status. |
| Access logout endpoint | PASS (owner-reported confirmation) | Owner visited the protected origin's /cdn-cgi/access/logout and reported successful logout. Owner then confirmed that returning to the exact root after logout displayed the Access login screen. Post-logout browser access is blocked as expected; replay of previously issued tokens and administrative revocation are not independently tested. |
| Automatic session expiration | PASS (owner-reported) | Owner confirmed leaving the successful probe untouched for the full 35-minute test interval and refreshing; the owner was required to log in again before authorization success returned. This supports reauthentication after the configured 30-minute session; exact token expiry and MFA challenge on this particular refresh were not independently verified. |
| Authenticated non-owner rejection | BLOCKED (live test; local mock denial tested) | Owner confirmed no second controlled email identity is available. Exact owner-only Allow policy and server-side identity check remain in place; no test user, policy expansion or additional permissions created. Do not treat this as a live pass. |
| Arbitrary query | PASS (owner-reported, local tests also passed) | Owner followed the instruction to visit exact root with ?probe=test and reported “not found”. HTTP status not independently captured. |
| Public hosting/DNS/email/SEO/analytics | No project-side changes made | The separate preparation branch remains unmerged. No existing website files, DNS records, mail records, SEO or analytics settings were intentionally changed in guided configuration; independent Cloud Browser navigation after owner authorization displayed the public homepage at its existing HTTPS origin with the expected page title, without an Access login redirect. This is a narrow public-homepage availability check; DNS, mail, SEO, and analytics behavior remain unverified. |

## Outstanding live checks — publishing remains blocked

- The owner reported completing a real second-factor prompt; independently verify a fresh owner login in Access authentication logs and confirm enrolled recovery method(s). No OTP, password, QR, cookie, JWT, API key or recovery code should be supplied or logged.
- Live authenticated non-owner denial is blocked pending a controlled separate identity. Do not use Everyone or a broad rule to test; keep all writes and GitHub integration blocked until resolved.
- Verify administrative revocation; confirm Access cookie attributes and security headers on the **authenticated** probe; check that surrounding browser UI does not cache sensitive material. The probe has no sensitive payload.
- Test authorized write-method rejection; test offline/back behavior and confirm alternate routes are absent. Check logs and rate limits/abuse safeguards, strict free-plan limits, rollback, account recovery, and public-site regression.
- No GitHub App integration, tokens, draft storage, direct publishing, or Agent Lee. Follow ADMIN_SECURITY.md for additional pre-write gates, including CSRF, structured validation, least privilege, explicit review/PR approval, branch protection, and monitoring.

Status: initial edge, owner authorization and owner-reported MFA challenge milestone achieved; Phase 9 security acceptance remains incomplete. Do not merge or activate writes.
