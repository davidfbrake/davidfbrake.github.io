# Alternate installable private dashboard — development only

**UNDEPLOYED / HOLD** (2027-01-01 Eastern time). This alternative preserves the original reviewed root-only `../worker.mjs`, the live authentication probe, and the public GitHub Pages site. It is a separate module, not a deployment instruction or authorization. The previous controlled rollback plan remains for the original root-only candidate, not this alternate multi-file design.

## What has been prepared

- Same read-only dashboard; neutral "Website admin" standalone app metadata and original burgundy/cream lock icons (192×192 and 512×512 PNG). Manifest start URL, scope and stable ID are all root-relative on the dedicated private Worker origin. No external app URLs, share/file handlers, launch data, or third-party scripts.
- Exactly three new static resource routes: `/app.webmanifest`, `/app-icon-192.png`, `/app-icon-512.png`. Each GET/HEAD invokes the original root gate with the current invocation's managed Access context, not a header/cookie claimed by the browser. The wrapper maps only exact asset paths with no query to the root gate, retains scheme/host/port, and returns the asset only after a verified 200 response with expected security-policy headers. Other paths, queries and methods stay with the original denial/404/405 behavior. No CORS allowance, credentials, publishing or provider API.
- Authorized dashboard adds a credentialed same-origin manifest link and local icon metadata, plus the exact root CSP additions `manifest-src 'self'; img-src 'self'`; its stylesheet hash and remaining policy are unchanged. All responses retain no-store, no-index, anti-framing and other original headers. No service worker, cache API usage, local/session storage, IndexedDB, offline private data or scripts. The neutral app name/icon may be retained by the operating system as installation metadata; already open content or OS/browser snapshots are not guaranteed to vanish after network loss or logout.
- Browser installation may be supported without a service worker; manifest and icons still need to load within the authenticated browser context. Actual Android/iOS/Desktop install UI, OS icon handling, live Cloudflare cookie behavior, native launch, offline reload and re-authentication are not yet verified. If a platform cannot install the private authenticated manifest, do not broaden Access or publish an unprotected preview; use a protected browser shortcut or retain the root-only dashboard while investigating.

## Evidence

The 87 new local route/security/manifest/PNG checks passed. GitHub-hosted [offline run 53121861899](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53121861899) on commit `b9dc48a6f452a620faf8951240744ab25174a669` (job 164498726264) independently passed **428/428** across ten required suites. The initial hosted browser run [53121870724](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/53121870724) observed successful credentialed Chromium manifest discovery, icon decode, and empty service-worker/web-storage checks, then failed in a browser navigation race after the simulated offline reload. A fresh-tab test-harness correction was committed; no candidate authorization or CSP changes were made in that correction. Browser rerun evidence is recorded separately after verification.

## Before any rollout

1. Complete the outstanding live authentication, authenticated non-owner denial, administrative revocation/recovery, headers/cookie and other release gates. Keep exact private host and All traffic Access, no alternate public routes, previews or broadened policies.
2. Independently review the alternate's four GET/HEAD routes and integration with the real managed Access context. Build/review the exact multi-file bundle or approved deployment mechanism only after authorization; verify binary contents and headers for all routes, including denied manifest/icons, authenticated link discovery, logout and expiry. Do not copy this prototype into the production editor as an unreviewed replacement. Identify the known-good prior deployment and authorized rollback route.
3. After separate authorization, test actual secure online install/launch and accessibility on the owner's selected devices, with the owner present for identity only. Recheck login after expiry/logout, browser history/offline behavior, no confidential persistence, no public-site regression, no new charges. Never request raw auth headers, codes or passwords.
4. No editing, Agent Lee, GitHub App, analytics connection or publishing before all relevant live gates and separate authorizations. This candidate does not supersede the release HOLD.

Provider/platform references checked 2027-01-01:
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-getAppManifest
