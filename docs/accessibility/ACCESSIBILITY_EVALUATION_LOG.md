# Accessibility Evaluation and Remediation Log

**Site:** [David F. Brake — AI Evaluation Portfolio](https://davidfbrake.github.io/)  
**Evaluation date:** December 28, 2026  
**Target:** [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/), with selected AAA improvements where practical.  
**Status:** Ongoing; full conformance has not been established.

## Scope and method

This record covers the independently maintained portfolio homepage, its reading controls and on-page content. It does not extend conformance claims to external GitHub repositories, Substack, LinkedIn, ORCID, linked PDFs, or other third-party services. This is an AI-assisted technical evaluation, not an independent audit or a certification. The owner welcomes independent review and retains final judgment.

Methods: inspect HTML/CSS, calculate WCAG relative-luminance contrast, inspect rendered text and accessibility-tree structure in a browser, test keyboard operation and reading settings, measure responsive width/overflow and navigation targets, and review content for cognitive accessibility. Report only the checks actually performed. Screen-reader speech, browser zoom, high-contrast operating system modes, additional browsers/devices and usability with disabled participants require separate evidence.

WCAG 3 remains an evolving draft; the evaluation uses the finalized WCAG 2.2 standard.

## Baseline evidence

On December 28, 2026, the deployed earlier two-theme homepage was checked in Chrome. In each theme 163 rendered text samples were evaluated against the AA text-contrast thresholds using computed foreground and background colors (gradient endpoints considered). No measured failures were found. The lowest ratios were 4.95:1 (light), 8.18:1 (dark). These measurements exclude untested interaction states and are not a full accessibility evaluation. The theme toggle was operated with Space and Enter, displayed a visible focus indicator, and measured 46 CSS pixels high. The original navigation and non-text contrast, magnification, and assistive-technology experience were not fully assessed.

## Remediation and verification register

| ID | Finding or opportunity | Remediation | WCAG 2.2 reference | Status |
|---|---|---|---|---|
| A11Y-001 | Light secondary text passed AA but had limited margin above 4.5:1. | Darken secondary text while preserving the cream, burgundy and gold palette; retain dark-mode colors. | 1.4.3 AA; 1.4.6 AAA | Verified: measured normal-state text in both themes exceeds 7:1; wider interaction-state testing remains open |
| A11Y-002 | No adjustable text-size control. | Add labeled native select with 100%, 125%, 150%, 200% settings; use relative type and maintain browser zoom. Preference storage is optional. | 1.4.4, 1.4.10, 4.1.2 | Verified: 4 settings, keyboard operation, 200% root font size and saved preference |
| A11Y-003 | Some header/footer link hit areas were small; verify focus and skip behavior. | Enlarge navigation links, keep visible focus and make the main landmark a skip-link focus target. | 2.1.1, 2.4.1, 2.4.7, 2.4.11, 2.5.8 | Verified in desktop Chrome: 62 focus stops including skip link; smooth-scroll defect corrected and retested |
| A11Y-004 | Repeated publication link labels are less clear out of context. | Add accessible names that retain the visible wording and identify the related publication; keep existing headings, landmarks, meaningful portrait alternative text and decorative empty alternatives. | 1.1.1, 1.3.1, 2.4.4, 2.5.3, 4.1.2 | Verified source and browser accessibility tree; actual screen-reader speech remains open |
| A11Y-005 | Navigation, panels and controls may overflow at increased text sizes. | Wrap controls, navigation and button labels; use flexible grids and single-column presentation for larger reading sizes; allow words to wrap. | 1.4.4, 1.4.10, 1.4.12 | Verified responsive width and reading-size cases in Chrome; actual browser zoom/text spacing remain open |
| A11Y-006 | Visitors need a transparent accessibility policy and feedback channel. | Add a public statement with reading options, evaluation status, remediation log and LinkedIn accessibility-feedback route; retain unresolved findings. | Transparency and continuous improvement (not proof of WCAG conformance) | Verified live statement and in-page navigation; independent feedback not yet received |
| A11Y-007 | Cognitive accessibility needs review beyond contrast and markup. | Preserve the hiring-team starting points, clear navigation, section headings and explicit On/Off state. Clarify repeated publication link names; avoid adding unnecessary content or controls. | 3.1.1, 3.2.3, 3.2.4; [W3C cognitive accessibility guidance](https://www.w3.org/TR/coga-usable/) | Initial editorial review; independent usability review pending |
| A11Y-009 | Five focus targets were temporarily off-screen during desktop keyboard traversal with smooth scrolling. | Disable animated scrolling by default. | 2.4.7, 2.4.11; motion-related usability | Verified: all five previously delayed targets immediately came into view on retest |
| A11Y-010 | Major portfolio sections lacked explicit landmark names. | Associate their existing headings with regions and name the credentials complementary landmark. | 1.3.1, 2.4.6 | Verified in browser accessibility tree; actual screen-reader use pending |
| A11Y-008 | Full assistive-technology, cross-browser and user testing required. | Arrange independent review; test NVDA/Chrome or Firefox, VoiceOver/Safari, TalkBack/Android, actual browser zoom, text-spacing overrides and forced colors. Record barriers and re-test fixes. | All applicable A/AA criteria | Open |

## Post-remediation verification — December 28, 2026

**Release:** homepage and stylesheet version `accessibility-3`; HTML commit `c0bc8221a436b9909e9fe402d6573c12e305a871`. Live Chrome browser inspection plus source and JavaScript logic checks. Desktop viewport 1536 CSS pixels (1521-pixel client width with scrollbar); temporary test viewports 320, 375 and 768 CSS pixels. Testing used normal-state computed CSS colors and gradient endpoint colors, not pixel screenshots or every possible interaction state.

| Check | Evidence / observed result | Outcome |
|---|---|---|
| Light-mode normal-state text contrast | 176 measured samples; minimum 7.15:1, improved from 4.95:1; 0 measured AA failures | All measured samples meet the AAA text-contrast threshold |
| Dark-mode normal-state text contrast | 176 measured samples; minimum 8.18:1; 0 measured AA failures | All measured samples meet the AAA text-contrast threshold |
| Reading controls | Theme toggled with Space and Enter; native Text size select operated with ArrowDown/ArrowUp; 16px root at 100%, 20px at 125%, 24px at 150%, 32px at 200%. 125% persisted after reload. Logic checks included unavailable storage and invalid saved values. | Pass in tested browser/source logic; settings restored to 100%, light |
| Responsive layout | 20 width/theme/size configurations: both themes at 320 CSS px and all four settings; both themes at 375, 768 and desktop at 100% and 200%. No horizontal document overflow or element bounding boxes extending outside the client width in these checks. | Pass for measured reflow conditions; not a substitute for actual browser zoom, manual clipping/text-spacing or physical-device testing |
| Navigation target size | Measured header/footer navigation links at least 44 CSS px high at tested widths; reading controls at least 46 CSS px high at normal text size. | Selected controls exceed the WCAG 2.2 AA minimum target dimension; other links still require criterion-specific review |
| Keyboard navigation | Skip link moved focus to main. At desktop in light mode, 61 subsequent Tab stops traversed in sequence with solid focus outlines; no positive tabindex. Reverse Tab checked from footer. Five initially off-screen focus targets investigated; smooth scroll disabled, all five passed immediate-visibility retest. | Observed desktop sequence reachable; no trap observed in tested route; additional browsers, mobile and more focus-obscuration checks remain open |
| Accessibility-tree inspection | Browser exposed banner, main, footer, named navigation and eight named regions including the hiring, work, library, publication, integrity, About and accessibility sections; complementary landmarks named. Native theme button and labeled Text size combobox exposed. One H1 and no skipped heading levels in source; English language and descriptive title; all five image assets loaded, all have alt attributes, portrait described and redundant/decorative images have empty alt; zero invalid aria-labelledby references and zero missing in-page fragment targets. | Verified semantic structure, not screen-reader speech |
| Cognitive accessibility review | Keyboard navigation to hiring starting points (7 links), research library (5 links), and accessibility statement (3 links) reached correct headings and visible sections. Contextual accessible source-link labels, explicit appearance state, labeled reading-size control and feedback route. | Initial walkthrough complete; comprehension and usability testing with people with disabilities remains open |
| Public documentation | Live Accessibility statement links to this register and provides a LinkedIn accessibility-feedback route. | Published |

### Focus correction retest

The initial traversal identified five links whose focus indicators existed but briefly fell outside the viewport while smooth scrolling proceeded: Read case study 001, Publication archive, Connect on LinkedIn, the WCAG guidelines link and this evaluation log link. After setting the default document scroll behavior to auto, the same Tab transitions placed all five targets on-screen immediately in the retest. This is a documented usability correction, not an all-context focus-obscuration conformance claim.

### A/AA criterion triage (initial scope review, not a conformance determination)

The following checklist groups the WCAG 2.2 A/AA criteria by evidence and applicability. “Evidence” means the listed tests support evaluation, not that the entire criterion has been independently certified. Features outside this homepage's scope should be revisited if the site changes.

| Criteria | Current evidence and remaining work |
|---|---|
| 1.1.1 Non-text content; 1.3.1 Info and relationships; 1.3.2 Meaningful sequence; 1.3.3 Sensory characteristics | Source and accessibility-tree evidence: headings, landmarks, links, native controls and alt attributes; independent screen-reader and meaningful-order review pending. |
| 1.2.1–1.2.5 Time-based media | No embedded audio/video/live media on this homepage. External publication audio and linked material require separate evaluation. |
| 1.3.4 Orientation; 1.3.5 Identify input purpose | Responsive portrait-width evidence, no orientation lock in source; real-device orientation pending. No field collecting user personal information on the homepage; text-size select is a reading preference. |
| 1.4.1 Use of color; 1.4.2 Audio control; 1.4.3 Contrast minimum; 1.4.5 Images of text | On/off labels supplement color; most links explicitly styled/underlined or structurally distinguishable, native control labels; no auto-playing audio or text-dependent graphics on homepage. Measured text contrast verified; complete color-only cue and image-text review pending. |
| 1.4.4 Resize text; 1.4.10 Reflow; 1.4.11 Non-text contrast; 1.4.12 Text spacing; 1.4.13 Content on hover or focus | Reading-size and viewport checks complete in Chrome; focus and primary reading-control contrast sampled. Actual zoom, text-spacing override, forced-color and exhaustive interaction-state/non-text checks pending. No custom hover-only popover observed in source. |
| 2.1.1 Keyboard; 2.1.2 No keyboard trap; 2.1.4 Character key shortcuts | Native links, button and select; desktop Tab sequence and control activation evidence. No custom single-character shortcuts in source; repeat in other environments and with assistive technologies. |
| 2.2.1 Timing adjustable; 2.2.2 Pause, stop, hide; 2.3.1 Three flashes or below threshold | No time limit, moving content, automatic updates or flashing effects observed on this homepage; smooth scrolling removed. Revisit if media or animation is added. |
| 2.4.1 Bypass blocks; 2.4.2 Page titled; 2.4.3 Focus order; 2.4.4 Link purpose; 2.4.5 Multiple ways; 2.4.6 Headings/labels; 2.4.7 Focus visible; 2.4.11 Focus not obscured minimum | Skip focus, title, desktop keyboard order, accessible link labels, named landmarks and outline evidence; five delayed focus targets fixed. Site is a single homepage with in-page navigation (multi-page requirement not relevant to current scope). Check additional viewports and assistive technologies. |
| 2.5.1 Pointer gestures; 2.5.2 Pointer cancellation; 2.5.3 Label in name; 2.5.4 Motion actuation; 2.5.7 Dragging movements; 2.5.8 Target size minimum | Native controls; no custom path gestures, motion or dragging. Accessible names retain visible label text; selected target measurements above 44px. Complete touch, pointer cancellation and all applicable target-spacing checks pending. |
| 3.1.1 Language of page; 3.1.2 Language of parts | English page language declared; names and abbreviations reviewed at source level. Further human review of pronunciation/language changes pending. |
| 3.2.1 On focus; 3.2.2 On input; 3.2.3 Consistent navigation; 3.2.4 Consistent identification; 3.2.6 Consistent help | Native focus and intended reading-preference changes do not navigate unexpectedly in tested routes. One-page scope; navigation and feedback labels reviewed, consistent help across additional pages to be reviewed if added. |
| 3.3.1 Error identification; 3.3.2 Labels or instructions; 3.3.3 Error suggestion; 3.3.4 Error prevention (legal, financial, data); 3.3.7 Redundant entry; 3.3.8 Accessible authentication minimum | Labeled theme and text-size controls, constrained options, saved preference. No form submission, login, legal/financial transaction, or multi-step data entry on homepage. Revisit if functionality expands. |
| 4.1.2 Name, role, value; 4.1.3 Status messages | Native name/role/selected option; `aria-pressed` state synchronized with visible On/Off, and persistence tested. No separate dynamic status-message workflow observed; actual screen-reader announcements pending. |

## Verification protocol

1. **Contrast:** Check normal and large text, links, secondary text, selected/hover/focus states, and essential component boundaries in both themes. WCAG AA requires 4.5:1 for normal text, 3:1 for large text and meaningful non-text components where applicable; AAA normal text contrast is 7:1. Record lowest measured ratios and failed elements, if any. Do not round a failing ratio into a pass.
2. **Keyboard:** Starting from page entry, use Tab/Shift+Tab through the skip link, identity, appearance toggle, text-size select and links; activate with Enter/Space as appropriate. Verify logical focus order, visible and unobscured focus, no traps, and skip-to-main focus. Test with a keyboard only.
3. **Responsive and magnification:** Test 320, 375, 768 and desktop CSS-pixel widths in both themes; use each reading-size setting. Check horizontal overflow, clipped or overlapping content, and accessible controls. Separately test actual browser zoom to 200% and 400%, using the 320-CSS-pixel reflow criterion where applicable.
4. **Text spacing:** Apply WCAG 1.4.12 spacing overrides (line height 1.5 times font size; paragraph spacing 2 times font size; letter spacing 0.12 times font size; word spacing 0.16 times font size). Verify no loss of content/function.
5. **Accessibility tree and screen readers:** Confirm language, page title, semantic landmarks, heading hierarchy, accessible link names, labels, toggle state and meaningful image alternatives. With real screen readers, navigate by heading/landmark/link; switch theme and text size; listen for names, roles, states and unexpected announcements. DOM inspection alone is not a screen-reader test.
6. **Cognitive accessibility:** Ask independent users to locate a case study, find cited sources, adjust appearance and report feedback. Observe comprehension, effort, uncertainty and navigation barriers. Avoid inferring disability from test behavior. Document findings with consent and without private information.
7. **Additional criteria:** Review keyboard equivalents, color-only cues, motion/reduced motion, language, navigation consistency, target size and controls. Check all other applicable WCAG A/AA criteria; explicitly mark any not applicable with rationale and distinguish untested from pass. Audit linked documents or services separately when in scope.

## Outstanding checks and limits

- Independent screen-reader testing across NVDA, VoiceOver and TalkBack.
- Real browser zoom and OS forced-color/high-contrast tests, additional browsers and real mobile devices.
- Independent criterion-by-criterion conformance review beyond the initial A/AA triage above, including text spacing, complete interaction-state/non-text contrast and focus obscuration tests.
- Cognitive accessibility usability testing with people with disabilities; no claim of validated comprehension.
- Accessibility of externally hosted material and downloadable documents outside this homepage review.

## References

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [W3C Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [W3C Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/)
- [W3C Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/)

## Independent reviewer recruitment

Invite at least one qualified accessibility reviewer who was not involved in building the site, and where feasible volunteers with visual, motor and cognitive disabilities who consent to usability testing. Share the statement, this log and the task-based protocol. Ask reviewers to use their normal assistive technology, record their environment, findings, severity and reproducible steps, and distinguish observed evidence from suggestions. Do not ask for private medical information. Preserve dissenting and unresolved results; prioritize barriers by impact and retest each correction. No reviewer has been recruited or independently completed these checks yet.

## Maintenance

Retain previous findings and record the date, affected element, test environment, remediation, verification outcome and status. Re-run checks after material layout, content or palette changes. Do not publish a full conformance claim without adequate evidence. Accessibility feedback can be submitted through [the portfolio's accessibility statement](https://davidbrake.me/accessibility.html).

## Masthead layout regression check — December 28, 2026

**Change:** Expanded only the desktop masthead to use the available viewport, placing the portrait and identity 24 CSS pixels from the left edge at desktop widths. At standard text size and widths of at least 1260 CSS pixels the grid aligns the controls, navigation and contact link in one row when space permits; at smaller widths or increased reading sizes wrapping remains enabled. Reading-column width, DOM/tab sequence, targets, palette, focus styling and text-size functionality were preserved. Stylesheet `masthead-4`; HTML commit `2311bdec82ae1bd0cf5e285b3aded3053cb39675`.

**Live Chrome evidence:** At viewport widths of 1536 and 1280 CSS pixels in light mode (and 1536 in dark mode), the masthead was 86 CSS pixels high with a single 44-pixel navigation row and no horizontal document overflow. At 1200, 768 and 320 CSS pixels the navigation/controls reflowed with no horizontal document overflow. Tested 200% reading size at widths of 1536 and 320 CSS pixels, also without horizontal document overflow. The appearance toggle was operated with keyboard shortcuts and the text-size setting restored to 100%. These are targeted layout regression checks, not a new complete conformance assessment.

## Enlarged masthead navigation refinement — December 28, 2026

Moved Connect into the main navigation as the final link, with accessible name “Connect on LinkedIn,” preserving its position in the keyboard traversal order. The previous separate flex item forced a third masthead row at 200% text size. Stylesheet `masthead-5`; HTML commit `0c502dfa0b10409e03f891a320de90195e04c44c`.

Live Chrome checks: at 200% text size, Connect shares the navigation row with About and all five other section links at 1536 and 1280 CSS-pixel viewport widths (light mode), and 1536 in dark mode. At 320 CSS pixels and 200% text size, About and Connect wrap together on the last navigation row without horizontal overflow. At 1536 and 100% text size, all masthead controls and links remain on a single row. No horizontal document overflow was observed in these tested configurations; the original 200% light-mode preference was restored. This is a targeted layout regression test, not a full conformance audit.

## Warmer cream palette refinement — December 28, 2026

The light background was further warmed to #F2E2BE, paper panels to #F7EBD0, and inset sections to #E9D8B5. Secondary text was darkened to #493F42 to maintain strong contrast; the dark-mode colors were preserved. Stylesheet `warm-cream-6`; HTML commit `88dfef7b0d47eb810f69490dc9680980fe9bfc7b`.

Live Chrome normal-state contrast retest at 100% text size: 176 rendered text samples per theme; no measured AA failures; minimum 7.21:1 light mode (previously 7.15:1) and 8.18:1 dark mode. Both measured minima exceed the AAA normal-text contrast threshold. This is a targeted palette regression test, not a comprehensive conformance assessment. Original light-mode preference restored.

## Accessibility statement and direct feedback update — December 29, 2026

Expanded the [dedicated accessibility statement](https://davidbrake.me/accessibility.html) with plain-language guidance for dark mode, reading sizes, browser zoom, keyboard navigation, the skip link and the limits of preference storage and JavaScript. Added a direct email feedback route with a descriptive subject, retained LinkedIn as an alternative, and invited reports of barriers or alternate-format needs without requesting private medical information. Explicitly retained the known limitations and the existing independent-audit status. HTML commit `170c57ba45294ce95ab126881ea73ace69c4b9bf`.

**Targeted verification:** Source readback matched the committed HTML; unique IDs, in-page references and heading hierarchy checked; existing reading-control scripts unchanged. The deployed page was reviewed in desktop Chrome at 100% light mode: all new section headings and the direct email link were exposed in the accessibility tree, the link had the intended mailto destination and subject, and the 1,348 CSS-pixel client and document widths matched (no horizontal document overflow in this configuration). Email delivery was not tested, and these checks do not establish full WCAG conformance. All outstanding independent and assistive-technology checks remain open.

## Prominent accessibility navigation — December 29, 2026

Replaced the outlined masthead Connect link with a direct Accessibility link across all nine portfolio HTML pages. Existing LinkedIn and email contact routes outside the masthead remain intact. Removed a duplicate Accessibility link from the learning-resources navigation and set `aria-current="page"` on the dedicated accessibility page. The final link remains within the navigation group; responsive spacing was refined without reducing enlarged text, and wrapping remains available when space is insufficient. Stylesheet `accessibility-nav-9`; HTML/CSS commit `25581213f25de88d61f8deae6d22de442a3d6bdb`.

**Targeted verification:** Source readback matched the nine HTML files and stylesheet; each masthead contains exactly one Accessibility link. Live desktop Chrome at 1,348 CSS pixels showed seven navigation links on one row at 100% light mode and 200% in both light and dark mode, with matching client/document widths (no horizontal document overflow). Activation of the masthead link opened the dedicated accessibility statement, with the expected heading and current-page attribute. Original light mode and 100% text-size settings were restored. These checks are limited to the observed browser and viewport; independent accessibility review and the outstanding checks above remain open.

## Antique-gold accessibility navigation — December 29, 2026

Applied a restrained raised antique-gold gradient to the masthead Accessibility link in both themes, with fixed deep-maroon text (`#39101f`), a light gold border, three-pixel white keyboard-focus outline and system-color fallback for forced colors. Link dimensions, font size, navigation order, responsive wrapping, accessible name and current-page underline were preserved. Stylesheet `gold-accessibility-10`; HTML/CSS commit `1def9418ddf21975a80798d131bd38decbfff629`.

**Targeted verification:** Source readback matched all nine HTML documents and the stylesheet. Calculated relative-luminance contrast across the normal, hover and pressed gradient endpoints and solid fallbacks was at least 7.85:1 for the link label (normal-text WCAG AA minimum 4.5:1). The white outline on the light/dark masthead backgrounds calculates to 16.56:1 and 16.84:1, respectively. Live desktop Chrome computed styles confirmed the published gradient, maroon text, border and raised shadows. At 100% light mode and 200% light/dark mode, all seven links remained on one row, with matching document and viewport widths (1,348–1,363 CSS pixels during the checks). Keyboard Tab from About reached Accessibility with the expected visible three-pixel white outline; Enter opened the statement, where the link retained its current-page attribute and underline. The original 100% light-mode settings were restored. Screenshot capture timed out, so the checks use rendered DOM, computed styles and accessibility-tree observations. These targeted checks do not establish full WCAG conformance; forced-colors and independent assistive-technology checks remain outstanding.

**Additional observation (open, not attributed to this styling change):** After changing the reading-size setting on the accessibility statement and using browser Back, the restored homepage temporarily showed a stale 200% select value while the rendered link sizes matched 100%. Reload restored the consistent 100% selection. Investigate browser history restoration of the reading-size control separately; do not treat this observation as resolved or infer its cause without testing.

## Recruiter-first homepage consolidation — December 29, 2026

Reduced repeated homepage copy and links while keeping the existing navigating landmarks, skip link, masthead, embossed Accessibility action, reading controls, professional portrait, two completed evaluations and their original scores, independent-review and methodology limitations, contact options and access to detailed resources. The hiring-team list now has three starting points; the two additional project summaries are a compact row, and supplementary resources are a concise, responsive list. The full professional story, supporting Delaware Libraries report, professional mission and interests remain on the About page, which now also contains the ORCID link. All pre-existing homepage fragment identifiers were retained. No detailed research files were changed. HTML/CSS commit `43e4b16dc09e20ba3b565885b2f7470e09b0eb1e`.

**Targeted verification:** Source readback matched all three changed files, with no duplicate homepage IDs or missing internal page/fragment destinations in the checked source. Main-section HTML text was reduced from approximately 755 to 464 words (tag-stripping estimate); main-section link instances decreased from 32 to 21. On live desktop Chrome at 1,348 CSS pixels, 100% light mode used two-column evaluation and resource layouts; 200% in light and dark themes reflowed these and the About section to single columns, with no horizontal document overflow and seven navigation links sharing one row. Resource link target heights measured 44 CSS pixels at 100% and 46 at 200%. Live navigation to Hiring Teams, Selected work and the complete About story worked; the About page exposed the ORCID and supporting report links. Visually reviewed hero/hiring, featured work and About/resources at 100% light mode. Restored original light mode and 100% reading size. This is targeted regression evidence, not a full conformance audit; independent evaluation, mobile/assistive-technology checks and the earlier browser-history preference observation remain open.


## Phase 5 SEO regression check — December 30, 2026

**Scope:** Deployed homepage after the author-identity and descriptive-link improvements (website commit `4439888ec931c5d98cfb9f1bad41f624fd0860ec`). Live cloud Chrome accessibility-tree inspection and targeted keyboard activation; no source or styling changes were made during this test.

- Focused the Skip to content link and pressed Enter: the URL changed to `/#main` and focus moved to the main content container.
- Activated the Dark mode control using Space: its accessible state changed from off to on, and back to off after restoration.
- Operated the native Text size selector with End: its accessible value changed from 100% to 200%. Home restored the 100% value.
- Verified that the deployed homepage exposes descriptive case-study links and the ORCID researcher-profile link.

Original reading preferences were restored. These checks establish keyboard operation and accessibility-tree states for the specified controls, not the visual reflow at 200%, a mobile or screen-reader audit, independent evaluation, or WCAG conformance. Prior outstanding checks, including the browser-history restoration observation, remain open.


## 2026-12-31 — Final source review

Inspected 13 HTML pages for viewport declarations, duplicate IDs, image alt attributes, local file references and skip links. Added a missing skip link to the digital card. Live keyboard, assistive technology and reflow testing of this change remains pending. No full WCAG conformance claim.


## December 31, 2026 — Google PageSpeed Insights homepage audit

**Scope:** https://davidbrake.me/ (homepage only). David ran Google PageSpeed Insights and supplied photographs of the mobile and desktop result screens. The AI assistant transcribed the visible results; no independent rerun was performed.

| Category | Mobile | Desktop |
| --- | ---: | ---: |
| Performance | 99 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic browsing | 2/2 | 2/2 |

Desktop lab metrics visible in the photograph: First Contentful Paint 0.2 s; Largest Contentful Paint 0.2 s. Mobile timing metrics were not visible and are not recorded. These are dated automated lab results, not field measurements, a full-site audit, independent security certification, or proof of WCAG 2.2 AA conformance. Manual assistive-technology testing and previously documented open issues remain outstanding. No performance changes were recommended solely to increase the mobile score from 99 to 100.
