import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProposal, validateFixtureJson, createPreview, escapeHtmlText } from './proposal.mjs';

const fixture = Object.freeze({
  schemaVersion: 1, pageId: 'home', sectionId: 'introduction',
  expectedBlobSha: 'a'.repeat(40),
  originalText: 'Synthetic introduction.', proposedText: 'Revised synthetic introduction.',
});
const bad = [
  ['null', null, 'INVALID_SHAPE'], ['array', [], 'INVALID_SHAPE'],
  ['missing field', Object.fromEntries(Object.entries(fixture).filter(([k]) => k !== 'originalText')), 'INVALID_SHAPE'],
  ['extra path', { ...fixture, path: '../../secrets' }, 'INVALID_SHAPE'],
  ['extra operation', { ...fixture, operation: 'publish' }, 'INVALID_SHAPE'],
  ['prototype pollution key', JSON.parse(JSON.stringify(fixture).replace(/}$/, ',"__proto__":{"admin":true}}')), 'INVALID_SHAPE'],
  ['unsupported schema', {...fixture, schemaVersion: 2}, 'UNSUPPORTED_VERSION'],
  ['arbitrary path', {...fixture, pageId: '../../private'}, 'PAGE_NOT_ALLOWED'],
  ['encoded traversal', {...fixture, pageId: '%2e%2e%2fprivate'}, 'PAGE_NOT_ALLOWED'],
  ['prototype key', {...fixture, pageId: '__proto__'}, 'PAGE_NOT_ALLOWED'],
  ['constructor key', {...fixture, pageId: 'constructor'}, 'PAGE_NOT_ALLOWED'],
  ['unknown section', {...fixture, sectionId: 'script'}, 'SECTION_NOT_ALLOWED'],
  ['invalid revision', {...fixture, expectedBlobSha: 'main'}, 'INVALID_REVISION'],
  ['missing revision', {...fixture, expectedBlobSha: ''}, 'INVALID_REVISION'],
  ['empty', {...fixture, proposedText: ''}, 'INVALID_PLAIN_TEXT'],
  ['whitespace', {...fixture, proposedText: '   \n'}, 'INVALID_PLAIN_TEXT'],
  ['array body', {...fixture, proposedText: ['text']}, 'INVALID_PLAIN_TEXT'],
  ['markup', {...fixture, proposedText: '<b>unsafe</b>'}, 'INVALID_PLAIN_TEXT'],
  ['script', {...fixture, proposedText: '<script>unsafe</script>'}, 'INVALID_PLAIN_TEXT'],
  ['image event handler', {...fixture, proposedText: '<img src=x onerror=alert(1)>'}, 'INVALID_PLAIN_TEXT'],
  ['javascript URI', {...fixture, proposedText: 'JaVaScRiPt:alert(1)'}, 'INVALID_PLAIN_TEXT'],
  ['data URI', {...fixture, proposedText: 'data:text/html,example'}, 'INVALID_PLAIN_TEXT'],
  ['external URL', {...fixture, proposedText: 'https://example.test/'}, 'INVALID_PLAIN_TEXT'],
  ['file URI', {...fixture, proposedText: 'file:///tmp/example'}, 'INVALID_PLAIN_TEXT'],
  ['control character', {...fixture, proposedText: 'text\u0000'}, 'INVALID_PLAIN_TEXT'],
  ['bidi spoof', {...fixture, proposedText: 'text\u202e'}, 'INVALID_PLAIN_TEXT'],
  ['unpaired surrogate', {...fixture, proposedText: '\ud800'}, 'INVALID_PLAIN_TEXT'],
  ['oversize', {...fixture, proposedText: 'x'.repeat(2001)}, 'INVALID_PLAIN_TEXT'],
  ['no change', {...fixture, proposedText: fixture.originalText}, 'NO_CHANGE'],
];
for (const [name, value, code] of bad) {
  test('rejects ' + name, () => {
    assert.deepEqual(validateProposal(value), {ok:false, code});
    assert.deepEqual(createPreview(value), {ok:false, code});
  });
}
test('does not run accessor properties', () => {
  const value = {...fixture};
  Object.defineProperty(value, 'proposedText', { enumerable:true, get() { throw new Error('unexpected access'); } });
  assert.deepEqual(validateProposal(value), {ok:false, code:'INVALID_SHAPE'});
});
test('accepts legitimate Unicode, newline, quotes and ampersands', () => {
  const p = {...fixture, proposedText: 'CAFÉ & accessibility — “hello”\nInclusive design.'};
  const result = validateProposal(p);
  assert.equal(result.ok, true);
  assert.equal(result.proposal.proposedText, p.proposedText);
});
test('preview uses mapped page and no write capability', () => {
  const p = {...fixture, pageId: 'card'};
  const result = createPreview(p);
  assert.equal(result.ok, true);
  assert.equal(result.preview.repositoryPath, 'card/index.html');
  assert.equal(result.preview.publishingEnabled, false);
  assert.equal(result.preview.revisionVerified, false);
  assert.equal(result.preview.proposedText, fixture.proposedText);
  assert.ok(Object.isFrozen(result.preview));
});
test('HTML text is escaped even if it resembles an entity', () => {
  const result = createPreview({...fixture, proposedText: '&lt;script&gt; & "quoted"'});
  assert.equal(result.ok, true);
  assert.match(result.html, /&amp;lt;script&amp;gt; &amp; &quot;quoted&quot;/);
  assert.doesNotMatch(result.html, /<script>/);
  assert.equal(escapeHtmlText('<>"&\''), '&lt;&gt;&quot;&amp;&#39;');
});
test('synthetic JSON is bounded and validates shape', () => {
  assert.equal(validateFixtureJson(JSON.stringify(fixture)).ok, true);
  assert.deepEqual(validateFixtureJson('{broken'), {ok:false, code:'INVALID_JSON'});
  assert.deepEqual(validateFixtureJson(' '.repeat(22001)), {ok:false, code:'INVALID_JSON'});
});
test('preview output never reflects invalid input in errors', () => {
  const result = createPreview({...fixture, proposedText:'<script>synthetic_marker</script>'});
  assert.doesNotMatch(JSON.stringify(result), /synthetic_marker/);
});
