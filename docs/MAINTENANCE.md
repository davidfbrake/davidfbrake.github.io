# Portfolio maintenance checklist

Review monthly and after material changes.

- Verify GitHub Pages deployment and HTTPS, home page and priority pages.
- Check Search Console indexing, sitemap and crawl errors.
- Test consent in a fresh browser: no GA before acceptance; events after acceptance; no further collection after withdrawal.
- Review GA4 privacy settings and internal test traffic; do not interpret clicks as completed inquiries.
- Check internal and external links, résumé, vCard and QR destination.
- Test keyboard focus, skip links, 200% text size, mobile reflow and screen readers; record actual results in the accessibility log.
- Measure mobile and desktop performance using Lighthouse or PageSpeed Insights; record date and conditions.
- Review research citations, versions, corrections and recruiter-facing content.
- Preserve the approved theme and on-demand cookie preferences; test both themes after changes.
- Check domain renewal and account security annually; keep recovery methods current.

Source inspection is not equivalent to live browser testing, security certification or WCAG conformance.

## PWA foundation

Test manifest and installation on Android, iOS and desktop; verify offline default off, explicit opt-in, offline summary, refresh and deletion on opt-out. Verify analytics consent remains independent. Initial implementation uses a limited static summary only; no research or analytics caching. Device installation and live offline tests remain pending.

## Administration foundation

The management launchpad is public and noindex, not a private dashboard. Drafts remain in page memory; GitHub authenticates editing. Prefer branch and pull request review. No tokens, automatic writes or in-app authentication. Test mobile editing links, preview, copy and deployment workflow. Full private visual CMS requires separate authentication architecture and testing.
