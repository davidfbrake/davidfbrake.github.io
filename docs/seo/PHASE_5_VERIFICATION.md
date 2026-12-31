# Phase 5 SEO — verification record

**Date:** December 30, 2026 (America/New_York)

**Canonical domain:** https://davidbrake.me/

## Deployment and source checks

- Website commit `4439888ec931c5d98cfb9f1bad41f624fd0860ec` added linked author attribution, clearer case-study anchors, author/collection metadata, and an ORCID link. [GitHub Pages deployment](https://github.com/davidfbrake/davidfbrake.github.io/actions/runs/52886885387) reported success.
- All 12 sitemap-listed HTML pages had a canonical URL, distinct title, description and a single H1; 256 internal href/src references were checked against repository paths and HTML fragment IDs, with zero missing targets. This was a source-level check, not a test of every external server.
- Homepage, digital business card and AI-assisted hiring case study were opened on the deployed domain.

## Google Rich Results Test (smartphone inspection agent)

| Page | Crawl result | Supported structured data | Notes |
| --- | --- | --- | --- |
| [About](https://davidbrake.me/about.html) | Successful | 1 valid ProfilePage item | No warning displayed in summary. |
| [Case study 001](https://davidbrake.me/case-study-bank-phishing-low-vision.html) | Successful | 1 valid Article item | Non-critical issue displayed. |
| [Case study 002](https://davidbrake.me/case-study-ai-hiring-accessibility.html) | Successful | 1 valid Article item | Optional image field missing; no critical errors. |

Google test result pages: [About](https://search.google.com/test/rich-results/result?id=U55OjN0Yn_dkfEb893NHew), [case study 001](https://search.google.com/test/rich-results/result?id=g4S2gvblAq9-IXEyRMlB0Q), [case study 002](https://search.google.com/test/rich-results/result?id=vq4mczRS4bdj3mf2MmmAyA). Links may expire. These are live testing results, **not evidence of indexing, ranking, guaranteed enhanced search presentation or independently validated research**.

## Professional identity checks

- LinkedIn: the new domain was visible in Contact Info, About and the first Featured portfolio item. An additional Featured item still references the legacy GitHub Pages address; review before consolidation. No settings were changed.
- ORCID: the existing public record resolves and contains the legacy GitHub Pages portfolio address. Updating the URL to the canonical domain requires authorized account access. No changes made.
- Substack: public About page unavailable from the test browser (HTTP 403); verification remains pending. No settings changed.
- Zenodo: exact ORCID identifier search returned no matches. This does not establish absence of drafts or records without the identifier. No publication or DOI is asserted; archive only explicitly approved material.
- Google Search Console account-level verification and search performance remain pending. No paid advertising or tracking scripts were added.

## Bing Webmaster Tools — verified site and sitemap

- Signed in with the owner's authorized Microsoft account and granted Bing Webmaster Tools its requested read-profile permission.
- Added `https://davidbrake.me/` manually, using the HTML meta-tag verification method rather than changing DNS. [Commit f22b71c](https://github.com/davidfbrake/davidfbrake.github.io/commit/f22b71c6969a3e4b8cbbf67f031baeadefb34d1a) added the tag; its presence was checked on the live homepage. Bing then confirmed successful site addition.
- Submitted [sitemap.xml](https://davidbrake.me/sitemap.xml), which lists 12 URLs in the source repository. The [Bing sitemap dashboard](https://www.bing.com/webmasters/sitemaps?siteUrl=https://davidbrake.me/) showed one known sitemap, status **Processing**, zero reported errors and warnings, and zero URLs discovered at the time of submission. These initial numbers are not a completed crawl or evidence of indexing or rank improvement.
- Keep the verification tag in the homepage head to maintain ownership verification.

## Follow-up

1. With account authorization, update the ORCID portfolio URL; review other profile links.
2. Verify Google Search Console coverage and search performance. Recheck Bing sitemap processing, discovered and indexed URLs, and search performance.
3. Add article-specific images only if accurate, accessible, relevant, and approved; optional warnings do not invalidate the article markup.
4. Resume targeted mobile/assistive-technology and keyboard regressions; see [accessibility evaluation log](../accessibility/ACCESSIBILITY_EVALUATION_LOG.md).
5. Monitor actual search impressions, clicks and indexing over time. Do not infer improvement from a successful crawl or structured-data test alone.
