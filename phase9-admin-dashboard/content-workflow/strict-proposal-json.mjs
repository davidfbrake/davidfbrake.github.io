// Offline synthetic request-body parser for the narrow proposal schema only.
// Not a general JSON parser, not an HTTP handler, not imported by the Worker.
// No application credentials, network, persistence, authorization or publishing.
import { validateProposal, createPreview } from './proposal.mjs';

export const MAX_PROPOSAL_BYTES = 22000;
const KEYS = new Set(['schemaVersion','pageId','sectionId','expectedBlobSha','originalText','proposedText']);
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const LOCKED = Object.freeze({
  authorizationGranted: false, githubIntegrationEnabled: false, publishingEnabled: false,
});
const failure = code => Object.freeze({ok:false, code, ...LOCKED});
const invalid = () => failure('INVALID_REQUEST_BODY');

// Specialized iterative parser: exactly one object, six known string keys,
// five string values and literal numeric schema version 1. No recursion,
// nested values, arbitrary keys, numeric alternatives, duplicate keys, or
// implicit coercions. Decode individual JSON strings with the native parser
// after locating their boundaries; never parse the entire ambiguous object.
function parseFlatProposal(source) {
  let i = 0;
  const result = Object.create(null);
  function skipWhitespace() {
    while (i < source.length && (source[i] === ' ' || source[i] === '\t' || source[i] === '\r' || source[i] === '\n')) i++;
  }
  function take(c) {
    skipWhitespace();
    if (source[i] !== c) throw new SyntaxError();
    i++;
  }
  function stringToken() {
    skipWhitespace();
    if (source[i] !== '"') throw new SyntaxError();
    const start = i++;
    while (i < source.length) {
      const c = source[i++];
      if (c === '\\') {
        // Skip the immediately escaped character; native JSON.parse checks the
        // full escape syntax and Unicode sequence once a closing quote is found.
        if (i >= source.length) throw new SyntaxError();
        i++;
      } else if (c === '"') {
        const value = JSON.parse(source.slice(start, i));
        if (typeof value !== 'string' || !value.isWellFormed()) throw new SyntaxError();
        return value;
      } else if (c.charCodeAt(0) < 0x20) {
        throw new SyntaxError();
      }
    }
    throw new SyntaxError();
  }

  take('{');
  for (let n = 0; n < KEYS.size; n++) {
    if (n > 0) take(',');
    const key = stringToken();
    // Compare decoded key names, so e.g. "pageId" and "page\u0049d"
    // cannot name the same field twice using different escape spellings.
    if (!KEYS.has(key) || Object.hasOwn(result, key)) throw new SyntaxError();
    take(':');
    skipWhitespace();
    if (key === 'schemaVersion') {
      if (source[i] !== '1') throw new SyntaxError();
      i++;
      result[key] = 1;
    } else {
      result[key] = stringToken();
    }
  }
  take('}');
  skipWhitespace();
  if (i !== source.length) throw new SyntaxError();
  return validateProposal(result);
}

// The fixture accepts byte arrays only; rejects malformed UTF-8, BOM, and an
// oversize body before decoding. A real HTTP endpoint must enforce streaming
// limits before allocating a body, and check content type, content encoding,
// origin, CSRF, verified identity and rate limits separately.
export function parseSyntheticProposalBytes(bytes) {
  try {
    if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0 || bytes.byteLength > MAX_PROPOSAL_BYTES) return invalid();
    const source = decoder.decode(bytes);
    const parsed = parseFlatProposal(source);
    if (!parsed.ok) return failure(parsed.code);
    return Object.freeze({ok:true, code:'SYNTHETIC_BODY_VALIDATED', proposal:parsed.proposal, ...LOCKED});
  } catch {
    return invalid();
  }
}

// Optional end-to-end offline preview. Never grants approval or writes to disk.
export function previewSyntheticProposalBytes(bytes) {
  const parsed = parseSyntheticProposalBytes(bytes);
  if (!parsed.ok) return parsed;
  const preview = createPreview(parsed.proposal);
  if (!preview.ok) return failure(preview.code);
  return Object.freeze({ok:true, code:'SYNTHETIC_BODY_PREVIEW', preview:preview.preview, html:preview.html, ...LOCKED});
}
