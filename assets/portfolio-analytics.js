/* Portfolio-specific GA4 interactions. Standard page_view, file_download and
   outbound click events remain owned by GA4; these names identify intent only.
   No link URLs, link text, mail addresses, subjects or clipboard data are sent
   by this handler. Do not sum generic and portfolio-specific counts. */
(function () {
  'use strict';
  var events = [
    'resume_click', 'contact_email_click', 'research_inquiry_click',
    'accessibility_feedback_click', 'linkedin_click', 'github_click',
    'orcid_click', 'substack_click', 'methodology_link_click',
    'research_library_link_click', 'case_study_link_click',
    'digital_card_link_click', 'research_resource_click',
    'contact_card_download_click', 'card_qr_download_click', 'card_copy_success'
  ];
  function track(name) {
    if (window.dfbAnalyticsAllowed !== true || events.indexOf(name) === -1 || typeof window.gtag !== 'function') return;
    try { window.gtag('event', name, {send_to: 'G-LY7R8Z40HE'}); }
    catch (error) { /* Analytics must never interrupt navigation. */ }
  }
  window.dfbTrackPortfolioEvent = track;
  function classify(link) {
    var protocol = link.protocol;
    var host = (link.hostname || '').toLowerCase();
    var path = link.pathname || '';
    if (protocol === 'mailto:') {
      if (path.toLowerCase() !== 'contact@davidbrake.me') return null;
      // Match the site's fixed topic links; never send the subject value.
      if (link.search === '?subject=CAF%C3%89%20BREW%20methodology%20inquiry') return 'research_inquiry_click';
      if (link.search === '?subject=Accessibility%20feedback') return 'accessibility_feedback_click';
      return 'contact_email_click';
    }
    if (protocol !== 'https:' && protocol !== 'http:') return null;
    if (host === window.location.hostname) {
      if (path === '/assets/David_F_Brake_AI_Quality_Resume.pdf') return 'resume_click';
      if (path === '/card/david-f-brake.vcf') return 'contact_card_download_click';
      if (path === '/card/qr.png' && link.hasAttribute('download')) return 'card_qr_download_click';
      if (path === window.location.pathname || (path === '/card/' && window.location.pathname === '/card/index.html')) return null;
      if (path === '/methodology.html') return 'methodology_link_click';
      if (path === '/research.html') return 'research_library_link_click';
      if (path === '/case-study-bank-phishing-low-vision.html' || path === '/case-study-ai-hiring-accessibility.html') return 'case_study_link_click';
      if (path === '/card/' || path === '/card/index.html') return 'digital_card_link_click';
      return null;
    }
    if (host === 'linkedin.com' || host === 'www.linkedin.com') return 'linkedin_click';
    if (host === 'orcid.org') return 'orcid_click';
    if (host === 'geekde.substack.com') return 'substack_click';
    if (host === 'github.com' && /^\/davidfbrake\/(?:ai-response-quality-evaluation\/blob\/main\/docs\/research\/|open-research-library-public\/)/i.test(path)) return 'research_resource_click';
    if (host === 'github.com' && /^\/davidfbrake(?:\/|$)/i.test(path)) return 'github_click';
    if ((window.location.pathname === '/research.html' || window.location.pathname === '/methodology.html') && host !== '') return 'research_resource_click';
    return null;
  }
  function onLink(event) {
    if (!event.isTrusted || (event.type === 'click' && event.button !== 0) ||
        (event.type === 'auxclick' && event.button !== 1)) return;
    var target = event.target;
    var link = target && typeof target.closest === 'function' ? target.closest('a[href]') : null;
    if (link) track(classify(link));
  }
  document.addEventListener('click', onLink, {passive: true});
  document.addEventListener('auxclick', onLink, {passive: true});
}());
