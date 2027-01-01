import test from 'node:test';
import assert from 'node:assert/strict';
import { createSyntheticCsrfHarness, SYNTHETIC_ORIGIN, SYNTHETIC_PREVIEW_URL } from './csrf-simulation.mjs';

const now = 1_000_000;
const token = 'a'.repeat(64); // explicitly artificial fixture, never a secret
const session = Object.freeze({ sessionId: 'fixture-session-owner', ownerVerified: true, expiresAt: now + 120_000 });
const proof = Object.freeze({ sessionId: session.sessionId, token, issuedAt: now - 1_000, expiresAt: now + 30_000 });
const headers = Object.freeze({
  origin: SYNTHETIC_ORIGIN, 'sec-fetch-site': 'same-origin',
  'content-type': 'application/json', 'x-csrf-token': token,
});
function request(changes = {}) {
  return new Request(changes.url ?? SYNTHETIC_PREVIEW_URL, {
    method: changes.method ?? 'POST',
    headers: changes.headers ?? headers,
  });
}
const harness = (p = proof, time = now) => createSyntheticCsrfHarness(p, () => time);
function checkLocked(result) {
  assert.equal(result.authorizationGranted, false);
  assert.equal(result.publishingEnabled, false);
  assert.equal(result.githubIntegrationEnabled, false);
  assert.ok(Object.isFrozen(result));
  assert.deepEqual(Object.keys(result).sort(), ['authorizationGranted','code','githubIntegrationEnabled','ok','publishingEnabled'].sort());
}
function deny(h, r = request(), s = session) {
  const result = h.check(r, s);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'SYNTHETIC_REQUEST_DENIED');
  checkLocked(result);
  return result;
}
test('valid synthetic proof matches but grants no authorization or publishing', () => {
  const result = harness().check(request(), session);
  assert.equal(result.ok, true);
  assert.equal(result.code, 'SYNTHETIC_CSRF_MATCHED');
  checkLocked(result);
});
test('single-use proof rejects sequential replay', () => {
  const h = harness();
  assert.equal(h.check(request(), session).ok, true);
  deny(h);
});
test('single-process concurrent calls accept no more than one proof', async () => {
  const h = harness();
  const results = await Promise.all(Array.from({length: 12}, () => Promise.resolve().then(() => h.check(request(), session))));
  assert.equal(results.filter(r => r.ok).length, 1);
  results.forEach(checkLocked);
});
test('invalid request does not consume a valid unexpired fixture proof', () => {
  const h = harness();
  deny(h, request({headers: {...headers, origin: 'https://foreign.example.invalid'}}));
  assert.equal(h.check(request(), session).ok, true);
  deny(h);
});
for (const [name, changes] of [
  ['GET', {method:'GET'}], ['HEAD', {method:'HEAD'}], ['PUT', {method:'PUT'}],
  ['DELETE', {method:'DELETE'}], ['OPTIONS', {method:'OPTIONS'}],
  ['different host', {url:'https://other.example.invalid/api/proposal/preview'}],
  ['http origin', {url:'http://admin-test.example.invalid/api/proposal/preview'}],
  ['other path', {url:SYNTHETIC_ORIGIN + '/api/publish'}],
  ['query parameter', {url:SYNTHETIC_PREVIEW_URL + '?action=publish'}],
  ['trailing slash', {url:SYNTHETIC_PREVIEW_URL + '/'}],
  ['missing origin', {headers:Object.fromEntries(Object.entries(headers).filter(([k])=>k!=='origin'))}],
  ['foreign origin', {headers:{...headers,origin:'https://foreign.example.invalid'}}],
  ['lookalike origin', {headers:{...headers,origin:SYNTHETIC_ORIGIN+'.foreign.example.invalid'}}],
  ['null origin', {headers:{...headers,origin:'null'}}],
  ['same site not same origin', {headers:{...headers,'sec-fetch-site':'same-site'}}],
  ['cross-site fetch', {headers:{...headers,'sec-fetch-site':'cross-site'}}],
  ['missing fetch metadata', {headers:Object.fromEntries(Object.entries(headers).filter(([k])=>k!=='sec-fetch-site'))}],
  ['HTML form', {headers:{...headers,'content-type':'application/x-www-form-urlencoded'}}],
  ['text/plain', {headers:{...headers,'content-type':'text/plain'}}],
  ['missing content type', {headers:Object.fromEntries(Object.entries(headers).filter(([k])=>k!=='content-type'))}],
  ['missing token', {headers:Object.fromEntries(Object.entries(headers).filter(([k])=>k!=='x-csrf-token'))}],
  ['wrong token', {headers:{...headers,'x-csrf-token':'b'.repeat(64)}}],
  ['malformed token', {headers:{...headers,'x-csrf-token':'invalid'}}],
  ['duplicate token', {headers:{...headers,'x-csrf-token':token+', '+token}}],
]) test('rejects '+name, () => deny(harness(), request(changes)));

for (const [name,s] of [
  ['no trusted session',null],
  ['unverified owner',{...session,ownerVerified:false}],
  ['truthy non-boolean owner',{...session,ownerVerified:'true'}],
  ['other session',{...session,sessionId:'fixture-session-other'}],
  ['expired session',{...session,expiresAt:now}],
  ['proof outliving session',{...session,expiresAt:now+1000}],
  ['invalid session expiry',{...session,expiresAt:NaN}],
]) test('rejects '+name, () => deny(harness(), request(), s));

for (const [name,p,time] of [
  ['expired proof',proof,proof.expiresAt],
  ['future-issued proof',proof,proof.issuedAt-1],
  ['invalid clock',proof,NaN],
  ['excess lifetime',{...proof,expiresAt:proof.issuedAt+300_001},now],
  ['invalid proof token',{...proof,token:'bad'},now],
  ['invalid fixture ID',{...proof,sessionId:'actual-account-session'},now],
  ['missing proof',null,now],
]) test('rejects '+name, () => deny(harness(p,time)));

test('spoofed request identity and owner flag cannot replace trusted context', () => {
  deny(harness(), request({headers:{...headers,'x-owner-verified':'true','cf-access-authenticated-user-email':'fixture@example.invalid'}}), null);
});
test('denial is generic and never echoes marker, token, session ID or request details', () => {
  const result = deny(harness(), request({headers:{...headers,'x-csrf-token':'synthetic-marker'}}));
  assert.doesNotMatch(JSON.stringify(result), /synthetic-marker|fixture-session|aaaaaaa/);
});
test('rejects arbitrary non-Request objects', () => deny(harness(), {method:'POST',url:SYNTHETIC_PREVIEW_URL,headers:new Headers(headers)}));
