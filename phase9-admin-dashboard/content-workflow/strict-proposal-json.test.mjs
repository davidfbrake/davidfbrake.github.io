import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PROPOSAL_BYTES, parseSyntheticProposalBytes, previewSyntheticProposalBytes } from './strict-proposal-json.mjs';
import { prepareSimulatedReview } from './review.mjs';

const fixture = Object.freeze({
  schemaVersion: 1, pageId: 'home', sectionId: 'introduction',
  expectedBlobSha: 'a'.repeat(40), originalText: 'Original synthetic text.',
  proposedText: 'Updated synthetic text.',
});
const enc = new TextEncoder();
const json = JSON.stringify(fixture);
const bytes = text => enc.encode(text);
const replace = (key, value) => JSON.stringify({...fixture, [key]:value});
function locked(r) {
  assert.ok(Object.isFrozen(r));
  assert.equal(r.authorizationGranted,false);
  assert.equal(r.githubIntegrationEnabled,false);
  assert.equal(r.publishingEnabled,false);
}
function rejected(raw, code = 'INVALID_REQUEST_BODY') {
  for (const fn of [parseSyntheticProposalBytes, previewSyntheticProposalBytes]) {
    const r = fn(typeof raw === 'string' ? bytes(raw) : raw);
    assert.equal(r.ok,false);
    assert.equal(r.code,code);
    locked(r);
    assert.deepEqual(Object.keys(r).sort(),['authorizationGranted','code','githubIntegrationEnabled','ok','publishingEnabled'].sort());
  }
}
test('parses valid byte body to a frozen, unprivileged proposal', () => {
  const r = parseSyntheticProposalBytes(bytes(json));
  assert.equal(r.ok,true); assert.equal(r.code,'SYNTHETIC_BODY_VALIDATED');
  assert.deepEqual(r.proposal,fixture); assert.ok(Object.isFrozen(r.proposal)); locked(r);
});
test('accepts reordered fields and JSON whitespace', () => {
  const r = parseSyntheticProposalBytes(bytes(' \t\n'+JSON.stringify(Object.fromEntries(Object.entries(fixture).reverse()),null,2)+'\r\n'));
  assert.equal(r.ok,true); assert.deepEqual(r.proposal,fixture); locked(r);
});
test('allows escaped key spelling if unique', () => {
  const r = parseSyntheticProposalBytes(bytes(json.replace('"pageId"', '"page\\u0049d"')));
  assert.equal(r.ok,true); assert.deepEqual(r.proposal,fixture);
});
test('preserves legitimate multilingual and escaped text', () => {
  const text = 'CAFÉ & "accessibility" \\ path — 🙂\nSecond line.';
  const r = parseSyntheticProposalBytes(bytes(replace('proposedText',text)));
  assert.equal(r.ok,true); assert.equal(r.proposal.proposedText,text);
});
test('allows a valid escaped surrogate pair', () => {
  const r = parseSyntheticProposalBytes(bytes(json.replace('"Updated synthetic text."','"Test \\ud83d\\ude42."')));
  assert.equal(r.ok,true); assert.equal(r.proposal.proposedText,'Test 🙂.');
});
test('a string containing braces, punctuation and escaped quotes is not parsed as fields', () => {
  const text = 'Text with { "pageId": "card", "schemaVersion": 2 }.';
  const r = parseSyntheticProposalBytes(bytes(replace('proposedText',text)));
  assert.equal(r.ok,true); assert.equal(r.proposal.proposedText,text);
});
test('body at exact size limit passes if valid, one byte above fails', () => {
  const padded = json+' '.repeat(MAX_PROPOSAL_BYTES-bytes(json).byteLength);
  assert.equal(parseSyntheticProposalBytes(bytes(padded)).ok,true);
  rejected(padded+' ');
});
test('decoded multibyte body is measured in bytes rather than characters', () => {
  const raw = ' '.repeat(MAX_PROPOSAL_BYTES-1)+'é';
  assert.equal(raw.length,MAX_PROPOSAL_BYTES);
  rejected(raw);
});
for (const [name, raw] of [
  ['empty bytes',new Uint8Array()],
  ['input is not bytes',null],
  ['plain object',fixture],
  ['root array','['+json+']'],
  ['root scalar','1'],
  ['empty object','{}'],
  ['missing field',JSON.stringify(Object.fromEntries(Object.entries(fixture).filter(([k])=>k!=='pageId')))],
  ['unknown field',json.replace('"pageId"','"path"')],
  ['extra field',json.slice(0,-1)+',"operation":"publish"}'],
  ['duplicate first field',json.replace('"pageId":"home"','"pageId":"card","pageId":"home"')],
  ['duplicate same value',json.replace('"pageId":"home"','"pageId":"home","pageId":"home"')],
  ['duplicate escaped name',json.replace('"pageId":"home"','"page\\u0049d":"card","pageId":"home"')],
  ['duplicate schema version',json.replace('"schemaVersion":1','"schemaVersion":2,"schemaVersion":1')],
  ['prototype key',json.replace('"pageId"','"__proto__"')],
  ['constructor key',json.replace('"pageId"','"constructor"')],
  ['case variant',json.replace('"pageId"','"PageId"')],
  ['nested object',json.replace('"Updated synthetic text."','{"text":"nested"}')],
  ['nested array',json.replace('"Updated synthetic text."','["text"]')],
  ['null value',json.replace('"Updated synthetic text."','null')],
  ['boolean value',json.replace('"Updated synthetic text."','true')],
  ['numeric string schema',json.replace('"schemaVersion":1','"schemaVersion":"1"')],
  ['fractional schema',json.replace('"schemaVersion":1','"schemaVersion":1.0')],
  ['exponential schema',json.replace('"schemaVersion":1','"schemaVersion":1e0')],
  ['other schema',json.replace('"schemaVersion":1','"schemaVersion":2')],
  ['leading zero',json.replace('"schemaVersion":1','"schemaVersion":01')],
  ['missing comma',json.replace(',"pageId"','"pageId"')],
  ['missing colon',json.replace('"pageId":','"pageId"')],
  ['trailing comma',json.slice(0,-1)+',}'],
  ['unquoted key',json.replace('"pageId"','pageId')],
  ['single quote',json.replace('"home"',"'home'")],
  ['comment',json.replace('"schemaVersion"','/*comment*/"schemaVersion"')],
  ['trailing body',json+'{}'],
  ['truncated body',json.slice(0,-1)],
  ['invalid escape',json.replace('"Updated synthetic text."','"invalid\\q"')],
  ['unescaped newline',json.replace('"Updated synthetic text."','"bad\nline"')],
  ['unpaired escaped surrogate',json.replace('"Updated synthetic text."','"bad\\ud800"')],
  ['BOM','\ufeff'+json],
  ['non-JSON whitespace','\u00a0'+json],
  ['invalid UTF-8',new Uint8Array([0xc0,0xaf])],
  ['truncated UTF-8',new Uint8Array([0xe2,0x82])],
]) test('rejects '+name, () => rejected(raw));

for (const [name,key,value,code] of [
  ['arbitrary page','pageId','../secrets','PAGE_NOT_ALLOWED'],
  ['unauthorized section','sectionId','footer','SECTION_NOT_ALLOWED'],
  ['invalid revision','expectedBlobSha','main','INVALID_REVISION'],
  ['markup','proposedText','<script>synthetic marker</script>','INVALID_PLAIN_TEXT'],
  ['URL','proposedText','javascript:bad','INVALID_PLAIN_TEXT'],
  ['encoded control','proposedText','text\u0000','INVALID_PLAIN_TEXT'],
  ['bidi','proposedText','text\u202e','INVALID_PLAIN_TEXT'],
  ['long text','proposedText','x'.repeat(2001),'INVALID_PLAIN_TEXT'],
  ['no change','proposedText',fixture.originalText,'NO_CHANGE'],
]) test('schema rejects '+name, () => rejected(replace(key,value),code));

test('preview escapes inert text and remains locked', () => {
  const p = previewSyntheticProposalBytes(bytes(replace('proposedText','&lt;example&gt; & "hello"')));
  assert.equal(p.ok,true); assert.equal(p.code,'SYNTHETIC_BODY_PREVIEW');
  assert.match(p.html,/&amp;lt;example&amp;gt; &amp; &quot;hello&quot;/);
  assert.equal(p.preview.revisionVerified,false); locked(p);
});
test('successful parsing composes with existing synthetic review only', () => {
  const p = parseSyntheticProposalBytes(bytes(json));
  const review = prepareSimulatedReview(p.proposal,{
    pageId:fixture.pageId,sectionId:fixture.sectionId,blobSha:fixture.expectedBlobSha,text:fixture.originalText,
  });
  assert.equal(review.ok,true); assert.equal(review.liveRevisionVerified,false); locked(review);
});
test('failure never includes rejected body text', () => {
  const r = parseSyntheticProposalBytes(bytes(json+'PRIVATE_FIXTURE_MARKER'));
  assert.equal(r.ok,false); assert.doesNotMatch(JSON.stringify(r),/PRIVATE_FIXTURE_MARKER/); locked(r);
});
