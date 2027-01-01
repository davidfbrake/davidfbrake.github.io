// UNDEPLOYED prototype. Pure validation and preview only.
// No filesystem, network, credentials, storage or publishing API.
const PAGES = Object.freeze({
  home: Object.freeze({ path: 'index.html', label: 'Homepage' }),
  about: Object.freeze({ path: 'about.html', label: 'Professional journey' }),
  research: Object.freeze({ path: 'research.html', label: 'Research library' }),
  methodology: Object.freeze({ path: 'methodology.html', label: 'CAFÉ methodology' }),
  publications: Object.freeze({ path: 'publications.html', label: 'Publications' }),
  accessibility: Object.freeze({ path: 'accessibility.html', label: 'Accessibility' }),
  card: Object.freeze({ path: 'card/index.html', label: 'Digital business card' }),
  development: Object.freeze({ path: 'development.html', label: 'Development case study' }),
  integrity: Object.freeze({ path: 'integrity.html', label: 'Research integrity' }),
  'learning-resources': Object.freeze({ path: 'learning-resources.html', label: 'Learning resources' }),
});
const KEYS = Object.freeze(['schemaVersion', 'pageId', 'sectionId', 'expectedBlobSha', 'originalText', 'proposedText']);
const MAX_CHARS = 2000;
const MAX_BYTES = 8000;
const MAX_JSON_BYTES = 22000;
const forbidden = /[<>\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u;
const urlLike = /(?:\b(?:https?|ftp|file|javascript|data|vbscript|mailto|tel):|\b[a-z][a-z0-9+.-]{1,30}:\/\/|\bwww\.)/i;
const enc = new TextEncoder();

function failure(code) { return Object.freeze({ ok: false, code }); }
function plainText(text) {
  return typeof text === 'string' && text.isWellFormed() && text.trim().length > 0 &&
    Array.from(text).length <= MAX_CHARS && enc.encode(text).length <= MAX_BYTES &&
    !forbidden.test(text) && !urlLike.test(text);
}
function fields(input) {
  if (!input || typeof input !== 'object') return null;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(input);
  if (keys.length !== KEYS.length || !KEYS.every(k => keys.includes(k))) return null;
  const descriptors = Object.getOwnPropertyDescriptors(input);
  if (!KEYS.every(k => Object.hasOwn(descriptors[k], 'value') && descriptors[k].enumerable)) return null;
  return Object.fromEntries(KEYS.map(k => [k, descriptors[k].value]));
}

// Accept only structured input; the path, operation and label are not supplied by the caller.
// The SHA and original text are *unverified* claims: a later authorized server would
// need a fresh repository read and compare-and-swap before any change is prepared.
export function validateProposal(input) {
  let p;
  try { p = fields(input); } catch { return failure('INVALID_SHAPE'); }
  if (!p) return failure('INVALID_SHAPE');
  if (p.schemaVersion !== 1) return failure('UNSUPPORTED_VERSION');
  if (typeof p.pageId !== 'string' || !Object.hasOwn(PAGES, p.pageId)) return failure('PAGE_NOT_ALLOWED');
  if (p.sectionId !== 'introduction') return failure('SECTION_NOT_ALLOWED');
  if (typeof p.expectedBlobSha !== 'string' || !/^[0-9a-f]{40}$/.test(p.expectedBlobSha)) return failure('INVALID_REVISION');
  if (!plainText(p.originalText) || !plainText(p.proposedText)) return failure('INVALID_PLAIN_TEXT');
  if (p.originalText === p.proposedText) return failure('NO_CHANGE');
  return Object.freeze({ ok: true, proposal: Object.freeze({ ...p }) });
}

// Optional bounded JSON entry point for synthetic test fixtures only. No HTTP access.
// JSON duplicate keys are parsed by the native parser; do not use this as a wire
// protocol until canonicalization and duplicate-key rejection are implemented.
export function validateFixtureJson(json) {
  if (typeof json !== 'string' || !json.isWellFormed() || enc.encode(json).length > MAX_JSON_BYTES) return failure('INVALID_JSON');
  try { return validateProposal(JSON.parse(json)); } catch { return failure('INVALID_JSON'); }
}

// HTML text-node context only (never attributes, URL, CSS or JavaScript contexts).
// For a future live preview, prefer textContent on a DOM node.
export function escapeHtmlText(text) {
  if (typeof text !== 'string') throw new TypeError('Expected text');
  return text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function createPreview(input) {
  const result = validateProposal(input);
  if (!result.ok) return result;
  const p = result.proposal;
  const page = PAGES[p.pageId];
  const preview = Object.freeze({
    pageLabel: page.label,
    repositoryPath: page.path,
    sectionLabel: 'Introduction',
    originalText: p.originalText,
    proposedText: p.proposedText,
    revisionVerified: false,
    publishingEnabled: false,
  });
  // Inert fragment suitable only for a text preview. All dynamic text is escaped;
  // no user-controlled markup, event handlers, URLs, templates or forms.
  const html = '<section aria-label="Change preview"><h2>' +
    escapeHtmlText(preview.pageLabel) + ' — Introduction</h2>' +
    '<p>Unverified revision. Preview only; publishing disabled.</p>' +
    '<h3>Before</h3><pre>' + escapeHtmlText(preview.originalText) +
    '</pre><h3>After</h3><pre>' + escapeHtmlText(preview.proposedText) + '</pre></section>';
  return Object.freeze({ ok: true, preview, html });
}
