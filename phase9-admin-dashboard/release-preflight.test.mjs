// Development-only source comparison; this cannot authorize deployment.
// Use no live services or real identity. No deployment command exists here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import probe from '../phase9-admin-probe/worker.mjs';
import candidate from './worker.mjs';

const probeSource=await readFile(new URL('../phase9-admin-probe/worker.mjs',import.meta.url),'utf8');
const candidateSource=await readFile(new URL('./worker.mjs',import.meta.url),'utf8');
const hostname='admin-test.example.workers.dev';
const root='https://'+hostname+'/';
const env=Object.freeze({
  ADMIN_HOSTNAME:hostname, OWNER_EMAIL:'owner@example.test', ACCESS_AUD:'a'.repeat(64),
});
const owner=(email=env.OWNER_EMAIL,aud=env.ACCESS_AUD)=>({access:{aud,getIdentity:async()=>({email})}});

function normalizedHeaders(headers){
  const values=Object.fromEntries(headers);
  values['content-security-policy']=values['content-security-policy'].replace(/; style-src 'sha256-[A-Za-z0-9+/=]+'$/,'');
  return values;
}
async function inputs(worker,url,method,ctx,bindings,headers){
  return worker.fetch(new Request(url,{method,headers}),bindings,ctx);
}
test('candidate preserves every byte of original fetch authorization and response logic',()=>{
  const marker='function reply(';
  assert.ok(probeSource.includes(marker)&&candidateSource.includes(marker));
  assert.equal(candidateSource.slice(candidateSource.indexOf(marker)),probeSource.slice(probeSource.indexOf(marker)));
});
test('candidate remains self-contained with no imported editor, analytics, network or storage capability',()=>{
  assert.doesNotMatch(candidateSource,/^\s*import\s|\bimport\s*\(|\bfetch\s*\(\s*['"]|new\s+WebSocket|caches\.|\.put\s*\(|\.delete\s*\(|serviceWorker|localStorage|sessionStorage|indexedDB/m);
  assert.doesNotMatch(candidateSource,/analyticsdata\.googleapis\.com|api\.github\.com|authorization:\s*['"]Bearer/i);
});
test('only CSP difference is exact stylesheet hash; all other headers are preserved',async()=>{
  const original=await inputs(probe,root,'GET',owner(),env);
  const next=await inputs(candidate,root,'GET',owner(),env);
  const body=await next.text();
  const css=body.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  assert.ok(css);
  const hash=createHash('sha256').update(css).digest('base64');
  assert.equal(next.headers.get('content-security-policy'),original.headers.get('content-security-policy')+"; style-src 'sha256-"+hash+"'");
  assert.deepEqual(normalizedHeaders(next.headers),normalizedHeaders(original.headers));
});
const cases=[
  ['owner root',root,'GET',owner(),env,{},200],
  ['owner HEAD',root,'HEAD',owner(),env,{},200],
  ['anonymous',root,'GET',{},env,{},403],
  ['wrong owner',root,'GET',owner('other@example.test'),env,{},403],
  ['wrong audience',root,'GET',owner(env.OWNER_EMAIL,'b'.repeat(64)),env,{},403],
  ['missing config',root,'GET',owner(),{...env,ACCESS_AUD:''},{},403],
  ['forged header',root,'GET',{},env,{'CF-Access-Authenticated-User-Email':env.OWNER_EMAIL},403],
  ['unauthenticated POST',root,'POST',{},env,{},403],
  ['owner POST',root,'POST',owner(),env,{},405],
  ['owner PUT',root,'PUT',owner(),env,{},405],
  ['owner DELETE',root,'DELETE',owner(),env,{},405],
  ['owner PATCH',root,'PATCH',owner(),env,{},405],
  ['owner OPTIONS',root,'OPTIONS',owner(),env,{},405],
  ['path',root+'api/publish','GET',owner(),env,{},404],
  ['query',root+'?x=test','GET',owner(),env,{},404],
  ['alternate hostname','https://preview-admin-test.example.workers.dev/','GET',owner(),env,{},403],
  ['non-HTTPS','http://'+hostname+'/','GET',owner(),env,{},403],
];
for(const [name,url,method,ctx,bindings,headers,expected] of cases){
  test('rollback/probe equivalence: '+name,async()=>{
    const original=await inputs(probe,url,method,ctx,bindings,headers);
    const next=await inputs(candidate,url,method,ctx,bindings,headers);
    assert.equal(original.status,expected);
    assert.equal(next.status,expected);
    assert.deepEqual(normalizedHeaders(next.headers),normalizedHeaders(original.headers));
    if(expected!==200||method==='HEAD') assert.equal(await next.text(),await original.text());
    else assert.match(await next.text(),/Owner authorization passed/);
  });
}
