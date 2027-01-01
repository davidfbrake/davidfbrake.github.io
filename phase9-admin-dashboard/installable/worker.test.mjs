import test from 'node:test';
import assert from 'node:assert/strict';
import base from '../worker.mjs';
import worker from './worker.mjs';

const env = {ADMIN_HOSTNAME:'admin-test.example.workers.dev',ACCESS_AUD:'a'.repeat(64),OWNER_EMAIL:'owner@example.test'};
const origin = 'https://'+env.ADMIN_HOSTNAME;
const owner = {access:{aud:env.ACCESS_AUD,getIdentity:async()=>({email:env.OWNER_EMAIL})}};
const paths = ['/', '/app.webmanifest', '/app-icon-192.png', '/app-icon-512.png'];
const req = (path,method='GET',options={}) => new Request(origin+path,{method,...options});
const call = (path,ctx=owner,method='GET',configuration=env) => worker.fetch(req(path,method),configuration,ctx);
const baseCsp = (await base.fetch(req('/'),env,owner)).headers.get('content-security-policy');

for (const path of paths) {
  test(path+' serves only authenticated owner GET',async()=>{
    const r=await call(path);
    assert.equal(r.status,200);
    assert.equal(r.headers.get('cache-control'),'no-store, private, max-age=0');
    assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow, noarchive');
    assert.equal(r.headers.get('x-frame-options'),'DENY');
    assert.equal(r.headers.get('referrer-policy'),'no-referrer');
    assert.equal(r.headers.get('strict-transport-security'),'max-age=31536000');
    assert.equal(r.headers.get('x-content-type-options'),'nosniff');
    assert.equal(r.headers.get('cross-origin-resource-policy'),'same-origin');
    assert.equal(r.headers.get('set-cookie'),null);
    assert.equal(r.headers.get('access-control-allow-origin'),null);
    assert.equal(r.headers.get('content-security-policy'),baseCsp+(path==='/'?"; manifest-src 'self'; img-src 'self'":""));
  });
  test(path+' HEAD no body, identical GET headers',async()=>{
    const get=await call(path),head=await call(path,owner,'HEAD');
    assert.equal(head.status,200);
    assert.deepEqual([...head.headers],[...get.headers]);
    assert.equal(await head.text(),'');
  });
  test(path+' anonymous denied',async()=>{
    const r=await call(path,{});assert.equal(r.status,403);assert.equal(await r.text(),'Access denied.');
    assert.equal(r.headers.get('content-security-policy'),baseCsp);
  });
  test(path+' wrong owner denied',async()=>{
    const r=await call(path,{access:{aud:env.ACCESS_AUD,getIdentity:async()=>({email:'other@example.test'})}});
    assert.equal(r.status,403);assert.equal(await r.text(),'Access denied.');
  });
  test(path+' wrong audience denied',async()=>{
    assert.equal((await call(path,{access:{aud:'b'.repeat(64),getIdentity:async()=>({email:env.OWNER_EMAIL})}})).status,403);
  });
  test(path+' missing configuration denied',async()=>assert.equal((await call(path,owner,'GET',{})).status,403));
  test(path+' forged header and cookie denied without managed context',async()=>{
    const r=await worker.fetch(req(path,'GET',{headers:{'Cf-Access-Authenticated-User-Email':env.OWNER_EMAIL,'Cf-Access-Jwt-Assertion':'synthetic-forged','Cookie':'CF_Authorization=synthetic-forged'}}),env,{});
    assert.equal(r.status,403);
  });
  test(path+' identity failure denies, does not reflect exception',async()=>{
    const r=await call(path,{access:{aud:env.ACCESS_AUD,getIdentity:async()=>{throw Error('sensitive-fixture')}}});
    assert.equal(r.status,403);assert.equal(await r.text(),'Access denied.');
  });
  test(path+' wrong hostname denied',async()=>assert.equal((await worker.fetch(new Request('https://wrong.example.workers.dev'+path),env,owner)).status,403));
  test(path+' insecure protocol denied',async()=>assert.equal((await worker.fetch(new Request('http://'+env.ADMIN_HOSTNAME+path),env,owner)).status,403));
  test(path+' non-default port denied',async()=>assert.equal((await worker.fetch(new Request(origin+':8443'+path),env,owner)).status,403));
  test(path+' query remains 404',async()=>assert.equal((await call(path+'?unexpected=1')).status,404));
  test(path+' validates real invocation identity exactly once',async()=>{
    let counter=0;
    const r=await call(path,{access:{aud:env.ACCESS_AUD,getIdentity:async()=>{counter++;return {email:env.OWNER_EMAIL};}}});
    assert.equal(r.status,200);assert.equal(counter,1);
  });
  for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS']){
    test(path+' rejects '+method,async()=>{
      const r=await call(path,owner,method);
      assert.equal(r.status,405);assert.equal(r.headers.get('allow'),'GET, HEAD');
      assert.equal(await r.text(),'Method not allowed.');
      assert.equal((await call(path,{},method)).status,403);
    });
  }
}
for(const unknown of ['/service-worker.js','/sw.js','/manifest.json','/api/publish','/app.webmanifest/','/APP.WEBMANIFEST','/app%2Ewebmanifest','/favicon.ico','/cdn-cgi/access/logout','/app-icon-180.png']){
  test('unknown route denied or absent: '+unknown,async()=>{
    assert.equal((await call(unknown)).status,404);
    assert.equal((await call(unknown,{})).status,403);
  });
}
test('manifest metadata stays neutral, relative and minimal',async()=>{
  const r=await call('/app.webmanifest');
  assert.equal(r.headers.get('content-type'),'application/manifest+json; charset=utf-8');
  const m=await r.json();
  assert.deepEqual(Object.keys(m).sort(),['id','name','short_name','start_url','scope','display','background_color','theme_color','prefer_related_applications','icons'].sort());
  assert.deepEqual([m.id,m.start_url,m.scope,m.display,m.prefer_related_applications],['/','/','/','standalone',false]);
  assert.equal(m.name,'Website admin');
  assert.deepEqual(m.icons.map(i=>[i.src,i.sizes,i.type,i.purpose]),[['/app-icon-192.png','192x192','image/png','any'],['/app-icon-512.png','512x512','image/png','any']]);
  assert.doesNotMatch(JSON.stringify(m),/https?:|@|davidbrake|token|share_target|file_handlers|protocol_handlers|serviceworker/i);
});
for(const size of [192,512])test('correct PNG dimensions '+size,async()=>{
  const r=await call('/app-icon-'+size+'.png');assert.equal(r.headers.get('content-type'),'image/png');
  const b=Buffer.from(await r.arrayBuffer());assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(b.subarray(12,16).toString(),'IHDR');assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
});
test('root markup only adds four local metadata tags; original page preserved',async()=>{
  const original=await (await base.fetch(req('/'),env,owner)).text();
  const r=await call('/'),html=await r.text();
  const addition=['<link rel="manifest" href="/app.webmanifest" crossorigin="use-credentials">','<link rel="icon" type="image/png" sizes="192x192" href="/app-icon-192.png">','<link rel="apple-touch-icon" href="/app-icon-192.png">','<meta name="theme-color" content="#641e36">'].join('\n')+'\n';
  assert.equal(html.replace(addition,''),original);
  assert.ok(html.includes(addition));assert.doesNotMatch(html,/<script\b|serviceWorker\.register|localStorage|sessionStorage|indexedDB/i);
});
test('denied and unknown responses remain identical to original',async()=>{
  for(const [path,ctx] of [['/',{}],['/not-found',owner],['/app.webmanifest?bad=1',owner]]){
    const a=await worker.fetch(req(path),env,ctx),b=await base.fetch(req(path),env,ctx);
    assert.equal(a.status,b.status);assert.deepEqual([...a.headers],[...b.headers]);assert.equal(await a.text(),await b.text());
  }
});
