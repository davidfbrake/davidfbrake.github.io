# Private administration security gate

Status: proposed architecture; public launchpad only. Direct publishing is blocked until all gates are verified.

- Separate private admin origin from public GitHub Pages; no public-site service worker scope over admin.
- Use managed identity with MFA/passkeys, explicit owner allowlist and server-side authorization on every request. Deny by default. No browser-stored GitHub tokens.
- Use server-side GitHub App credentials, restricted to this repository, minimum contents/pull-request permissions; short-lived installation tokens. Store secrets in managed secret storage.
- Secure HttpOnly SameSite session cookies, CSRF protection, session expiry and revocation; no sensitive caching; rate limits and audit logging without secrets.
- Structured content schema and escaped rendering; reject arbitrary HTML/script, unsafe URLs and unauthorized file paths. Review diffs; publish only via explicit approval and pull request. Protect main where supported; validate checks before merge.
- Verify HTTPS, security headers (including frame-ancestors), account recovery, MFA, branch protection, rollback and deployment monitoring. Test unauthorized access, session expiry, CSRF, XSS, privilege escalation and offline behavior before enabling writes.
- No analytics or third-party scripts in private admin. No confidential drafts in public repository.
- Hosting/identity provider, pricing and account setup remain unselected. Do not create paid services or credentials without owner approval.

Current mitigation: public launchpad has restrictive meta CSP, no-referrer policy, plain-text preview and clear-draft control; service worker bypasses management navigation cache. Meta CSP cannot enforce frame-ancestors; full HTTP headers require suitable hosting. Browser tests and account settings verification pending.
