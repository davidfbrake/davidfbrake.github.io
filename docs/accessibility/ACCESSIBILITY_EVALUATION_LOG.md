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
| A11Y-001 | Light secondary text passed AA but had limited margin above 4.5:1. | Darken secondary text while preserving the cream, burgundy and gold palette; retain dark-mode colors. | 1.4.3 AA; 1.4.6 AAA | Implemented; post-change verification pending |
| A11Y-002 | No adjustable text-size control. | Add labeled native select with 100%, 125%, 150%, 200% settings; use relative type and maintain browser zoom. Preference storage is optional. | 1.4.4, 1.4.10, 4.1.2 | Implemented; post-change verification pending |
| A11Y-003 | Some header/footer link hit areas were small; verify focus and skip behavior. | Enlarge navigation links, keep visible focus and make the main landmark a skip-link focus target. | 2.1.1, 2.4.1, 2.4.7, 2.4.11, 2.5.8 | Implemented; post-change verification pending |
| A11Y-004 | Repeated publication link labels are less clear out of context. | Add accessible names that retain the visible wording and identify the related publication; keep existing headings, landmarks, meaningful portrait alternative text and decorative empty alternatives. | 1.1.1, 1.3.1, 2.4.4, 2.5.3, 4.1.2 | Implemented; post-change verification pending |
| A11Y-005 | Navigation, panels and controls may overflow at increased text sizes. | Wrap controls, navigation and button labels; use flexible grids and single-column presentation for larger reading sizes; allow words to wrap. | 1.4.4, 1.4.10, 1.4.12 | Implemented; post-change verification pending |
| A11Y-006 | Visitors need a transparent accessibility policy and feedback channel. | Add a public statement with reading options, evaluation status, remediation log and LinkedIn accessibility-feedback route; retain unresolved findings. | Transparency and continuous improvement (not proof of WCAG conformance) | Implemented; post-change verification pending |
| A11Y-007 | Cognitive accessibility needs review beyond contrast and markup. | Preserve the hiring-team starting points, clear navigation, section headings and explicit On/Off state. Clarify repeated publication link names; avoid adding unnecessary content or controls. | 3.1.1, 3.2.3, 3.2.4; [W3C cognitive accessibility guidance](https://www.w3.org/TR/coga-usable/) | Initial editorial review; independent usability review pending |
| A11Y-008 | Full assistive-technology, cross-browser and user testing required. | Arrange independent review; test NVDA/Chrome or Firefox, VoiceOver/Safari, TalkBack/Android, actual browser zoom, text-spacing overrides and forced colors. Record barriers and re-test fixes. | All applicable A/AA criteria | Open |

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
- Manual checking of every applicable WCAG 2.2 A and AA criterion, including text spacing, interaction-state contrast and focus obscuration.
- Cognitive accessibility usability testing with people with disabilities; no claim of validated comprehension.
- Accessibility of externally hosted material and downloadable documents outside this homepage review.

## References

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [W3C Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [W3C Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/)
- [W3C Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/)

## Maintenance

Retain previous findings and record the date, affected element, test environment, remediation, verification outcome and status. Re-run checks after material layout, content or palette changes. Do not publish a full conformance claim without adequate evidence. Accessibility feedback can be submitted through [the portfolio's accessibility statement](https://davidfbrake.github.io/#accessibility).
