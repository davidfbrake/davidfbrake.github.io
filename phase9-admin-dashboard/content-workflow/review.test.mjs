import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareSimulatedReview, checkSimulatedAcknowledgement } from './review.mjs';

const p = Object.freeze({
  schemaVersion: 1, pageId: 'home', sectionId: 'introduction',
  expectedBlobSha: 'a'.repeat(40), originalText: 'Synthetic original text.',
  proposedText: 'Synthetic revision.',
});
const snapshot = Object.freeze({pageId:p.pageId, sectionId:p.sectionId, blobSha:p.expectedBlobSha, text:p.originalText});
const approval = Object.freeze({decision:'review-preview',fingerprint:prepareSimulatedReview(p,snapshot).fingerprint});
function locked(result) {
  assert.equal(result.publishingEnabled, false);
  assert.equal(result.githubIntegrationEnabled, false);
  assert.equal(result.authorizationGranted, false);
}
function reject(result, code) {
  assert.equal(result.ok, false);
  assert.equal(result.code, code);
  locked(result);
}
test('matching synthetic review contains inert preview and locked capabilities', () => {
  const result = prepareSimulatedReview(p,snapshot);
  assert.equal(result.ok,true);
  assert.equal(result.code,'SYNTHETIC_REVIEW_PREPARED');
  assert.equal(result.preview.originalText,p.originalText);
  assert.equal(result.preview.repositoryPath,'index.html');
  assert.match(result.fingerprint,/^[0-9a-f]{64}$/);
  assert.equal(result.liveRevisionVerified,false);
  locked(result);
});
test('matching acknowledgement cannot grant real authorization or publish', () => {
  const result = checkSimulatedAcknowledgement(p,snapshot,approval);
  assert.equal(result.ok,true);
  assert.equal(result.code,'SYNTHETIC_REVIEW_MATCHED');
  assert.equal(result.liveRevisionVerified,false);
  locked(result);
});
test('canonical fingerprint is independent of object property order', () => {
  const reordered = Object.fromEntries(Object.entries(p).reverse());
  assert.equal(prepareSimulatedReview(reordered,snapshot).fingerprint,approval.fingerprint);
});
for(const [name, input, snap, code] of [
  ['unknown page',{...p,pageId:'../private'},snapshot,'PAGE_NOT_ALLOWED'],
  ['unapproved section',{...p,sectionId:'footer'},snapshot,'SECTION_NOT_ALLOWED'],
  ['malicious content',{...p,proposedText:'<script>test</script>'},snapshot,'INVALID_PLAIN_TEXT'],
  ['missing snapshot',p,null,'INVALID_SNAPSHOT'],
  ['extra snapshot path',p,{...snapshot,path:'../other'},'INVALID_SNAPSHOT'],
  ['snapshot wrong page',p,{...snapshot,pageId:'card'},'WRONG_SNAPSHOT_TARGET'],
  ['snapshot wrong section',p,{...snapshot,sectionId:'footer'},'WRONG_SNAPSHOT_TARGET'],
  ['stale base revision',p,{...snapshot,blobSha:'b'.repeat(40)},'STALE_REVISION'],
  ['original text changed',p,{...snapshot,text:'Different synthetic original'},'ORIGINAL_TEXT_CHANGED'],
]) {
  test('rejects ' + name, () => {
    reject(prepareSimulatedReview(input,snap),code);
    reject(checkSimulatedAcknowledgement(input,snap,approval),code);
  });
}
for(const [name, ack, code] of [
  ['missing acknowledgement',null,'INVALID_ACKNOWLEDGEMENT'],
  ['arbitrary canPublish flag',{...approval,canPublish:true},'INVALID_ACKNOWLEDGEMENT'],
  ['rejected review',{...approval,decision:'reject'},'REVIEW_NOT_CONFIRMED'],
  ['publish decision',{...approval,decision:'publish'},'REVIEW_NOT_CONFIRMED'],
  ['bad fingerprint',{...approval,fingerprint:'invalid'},'INVALID_FINGERPRINT'],
  ['other fingerprint',{...approval,fingerprint:'b'.repeat(64)},'REVIEW_MISMATCH'],
]) {
  test('rejects ' + name, () => reject(checkSimulatedAcknowledgement(p,snapshot,ack),code));
}
test('changed content after review invalidates acknowledgement', () => {
  const changed = {...p,proposedText:'Different revision'};
  assert.notEqual(prepareSimulatedReview(changed,snapshot).fingerprint,approval.fingerprint);
  reject(checkSimulatedAcknowledgement(changed,snapshot,approval),'REVIEW_MISMATCH');
});
test('same text on a different allowlisted page invalidates acknowledgement', () => {
  const target = {...p,pageId:'card'}, other = {...snapshot,pageId:'card'};
  assert.notEqual(prepareSimulatedReview(target,other).fingerprint,approval.fingerprint);
  reject(checkSimulatedAcknowledgement(target,other,approval),'REVIEW_MISMATCH');
});
test('a new revision with same content still needs a new review', () => {
  const revised={...p,expectedBlobSha:'b'.repeat(40)}, current={...snapshot,blobSha:revised.expectedBlobSha};
  assert.notEqual(prepareSimulatedReview(revised,current).fingerprint,approval.fingerprint);
  reject(checkSimulatedAcknowledgement(revised,current,approval),'REVIEW_MISMATCH');
});
test('changing the original text needs a new review', () => {
  const revised={...p,originalText:'Different synthetic baseline'}, current={...snapshot,text:revised.originalText};
  reject(checkSimulatedAcknowledgement(revised,current,approval),'REVIEW_MISMATCH');
});
test('invalid data is not echoed in error responses', () => {
  const result=prepareSimulatedReview({...p,proposedText:'<script>synthetic_secret_marker</script>'},snapshot);
  assert.doesNotMatch(JSON.stringify(result),/synthetic_secret_marker/);
  locked(result);
});
test('objects with accessors cannot masquerade as acknowledgement', () => {
  const ack={...approval};
  Object.defineProperty(ack,'decision',{enumerable:true,get(){throw Error('unexpected access');}});
  reject(checkSimulatedAcknowledgement(p,snapshot,ack),'INVALID_ACKNOWLEDGEMENT');
});
test('simulation is immutable and has no action or credential outputs', () => {
  const preview=prepareSimulatedReview(p,snapshot);
  const checked=checkSimulatedAcknowledgement(p,snapshot,approval);
  assert.ok(Object.isFrozen(preview) && Object.isFrozen(checked));
  assert.deepEqual(Object.keys(checked).sort(),[
    'authorizationGranted','code','fingerprint','githubIntegrationEnabled',
    'liveRevisionVerified','ok','publishingEnabled','syntheticRevisionMatched',
  ].sort());
  locked(checked);
});
