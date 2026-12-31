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
- Google Search Console and Bing Webmaster Tools account-level verification and ranking data remain pending in this session. No new account connections, paid advertising, or tracking scripts were added.

## Follow-up

1. With account authorization, update the ORCID portfolio URL; review other profile links.
2. Verify Search Console coverage and search performance. Add Bing Webmaster Tools with site ownership verification, without unnecessary account permissions.
3. Add article-specific images only if accurate, accessible, relevant, and approved; optional warnings do not invalidate the article markup.
4. Resume targeted mobile/assistive-technology and keyboard regressions; see [accessibility evaluation log](../accessibility/ACCESSIBILITY_EVALUATION_LOG.md).
5. Monitor actual search impressions, clicks and indexing over time. Do not infer improvement from a successful crawl or structured-data test alone.
