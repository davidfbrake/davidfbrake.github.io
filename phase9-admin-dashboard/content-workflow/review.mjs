// UNDEPLOYED offline review simulation. No actual authentication, approval,
// authorization, persistence, GitHub operations or publishing.
import { createHash } from 'node:crypto';
import { validateProposal, createPreview } from './proposal.mjs';

const NO_CAPABILITIES = Object.freeze({
  publishingEnabled: false, githubIntegrationEnabled: false, authorizationGranted: false,
});
const fail = code => Object.freeze({ ok: false, code, ...NO_CAPABILITIES });
const SNAPSHOT_FIELDS = ['pageId', 'sectionId', 'blobSha', 'text'];
const ACK_FIELDS = ['decision', 'fingerprint'];

function readExactObject(input, keys) {
  try {
    if (!input || typeof input !== 'object') return null;
    const proto = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) return null;
    const own = Reflect.ownKeys(input);
    if (own.length !== keys.length || !keys.every(key => own.includes(key))) return null;
    const descriptors = Object.getOwnPropertyDescriptors(input);
    if (!keys.every(key => Object.hasOwn(descriptors[key], 'value') && descriptors[key].enumerable)) return null;
    return Object.fromEntries(keys.map(key => [key, descriptors[key].value]));
  } catch { return null; }
}

function hashProposal(p, mappedPath) {
  // Explicit ordered values eliminate property-order ambiguity.
  // This fingerprint is an integrity identifier, not a secret or authentication token.
  const canonical = JSON.stringify([
    'offline-review-v1', p.schemaVersion, p.pageId, mappedPath, p.sectionId,
    p.expectedBlobSha, p.originalText, p.proposedText,
  ]);
  return createHash('sha256').update(canonical, 'utf8').digest('hex');
}

// The snapshot comes ONLY from a synthetic test fixture in this prototype.
// In production, a trusted server must freshly obtain the correct repo and section,
// compare real blob/commit SHAs, and verify the exact full patch before approval.
export function prepareSimulatedReview(input, syntheticSnapshot) {
  const validated = validateProposal(input);
  if (!validated.ok) return fail(validated.code);
  const p = validated.proposal;
  const snapshot = readExactObject(syntheticSnapshot, SNAPSHOT_FIELDS);
  if (!snapshot) return fail('INVALID_SNAPSHOT');
  if (snapshot.pageId !== p.pageId || snapshot.sectionId !== p.sectionId) return fail('WRONG_SNAPSHOT_TARGET');
  if (snapshot.blobSha !== p.expectedBlobSha) return fail('STALE_REVISION');
  if (snapshot.text !== p.originalText) return fail('ORIGINAL_TEXT_CHANGED');

  const { preview, html } = createPreview(p);
  const fingerprint = hashProposal(p, preview.repositoryPath);
  return Object.freeze({
    ok: true, code: 'SYNTHETIC_REVIEW_PREPARED', fingerprint,
    preview,
    html,
    syntheticRevisionMatched: true, liveRevisionVerified: false,
    ...NO_CAPABILITIES,
  });
}

export function checkSimulatedAcknowledgement(input, freshSyntheticSnapshot, acknowledgement) {
  // Rebuild the review from the input and snapshot; never trust a stored/browser
  // preview, client-side permission flag or earlier revision claim.
  const prepared = prepareSimulatedReview(input, freshSyntheticSnapshot);
  if (!prepared.ok) return prepared;
  const ack = readExactObject(acknowledgement, ACK_FIELDS);
  if (!ack) return fail('INVALID_ACKNOWLEDGEMENT');
  if (ack.decision !== 'review-preview') return fail('REVIEW_NOT_CONFIRMED');
  if (typeof ack.fingerprint !== 'string' || !/^[0-9a-f]{64}$/.test(ack.fingerprint)) return fail('INVALID_FINGERPRINT');
  if (ack.fingerprint !== prepared.fingerprint) return fail('REVIEW_MISMATCH');
  // This is only an acknowledgement that the synthetic fingerprint matches.
  // It must NEVER be substituted for an authenticated approval or a commit action.
  return Object.freeze({
    ok: true, code: 'SYNTHETIC_REVIEW_MATCHED',
    fingerprint: prepared.fingerprint,
    syntheticRevisionMatched: true, liveRevisionVerified: false,
    ...NO_CAPABILITIES,
  });
}
