import test from 'node:test';
import assert from 'node:assert/strict';
import { createAbuseControlFixture, FIXTURE_LIMITS } from './abuse-control.mjs';

const at = (nowMs, verifiedOwnerFixture = true) => ({ nowMs, verifiedOwnerFixture });
const fill = (f, now, count=6) => {
  for(let i=0;i<count;i++) assert.equal(f.reserve(at(now)).code, 'reserved');
};

test('only a fixture reservation, never authorization or publishing', () => {
  const r = createAbuseControlFixture().reserve(at(100));
  assert.deepEqual(r, {code:'reserved',fixtureReservation:true,authorizationGranted:false,githubEnabled:false,publishingEnabled:false});
  assert.ok(Object.isFrozen(r));
});
test('policy constants immutable',()=>assert.ok(Object.isFrozen(FIXTURE_LIMITS)));
test('fixture API immutable',()=>assert.ok(Object.isFrozen(createAbuseControlFixture())));
test('six reservations accepted, seventh denied',()=>{const f=createAbuseControlFixture();fill(f,0);assert.equal(f.reserve(at(0)).code,'rate_limited');});
test('59,999ms does not refill short budget',()=>{const f=createAbuseControlFixture();fill(f,0);assert.equal(f.reserve(at(59_999)).code,'rate_limited');});
test('exact 60-second boundary refills short budget',()=>{const f=createAbuseControlFixture();fill(f,0);fill(f,60_000);assert.equal(f.reserve(at(60_000)).code,'rate_limited');});
test('rolling window prevents fixed-minute boundary burst',()=>{const f=createAbuseControlFixture();fill(f,59_999);assert.equal(f.reserve(at(60_000)).code,'rate_limited');});
test('denied retries do not consume additional reservations',()=>{const f=createAbuseControlFixture();fill(f,0);for(let i=0;i<50;i++)assert.equal(f.reserve(at(1000)).code,'rate_limited');fill(f,60_000);});
test('sustained limit across short windows',()=>{const f=createAbuseControlFixture();for(let i=0;i<5;i++)fill(f,i*60_000);assert.equal(f.reserve(at(300_000)).code,'rate_limited');});
test('hour boundary restores only expired reservations',()=>{const f=createAbuseControlFixture();for(let i=0;i<5;i++)fill(f,i*60_000);assert.equal(f.reserve(at(3_599_999)).code,'rate_limited');fill(f,3_600_000);assert.equal(f.reserve(at(3_600_000)).code,'rate_limited');});
test('staggered reservations expire separately',()=>{const f=createAbuseControlFixture();fill(f,0,3);fill(f,20_000,3);fill(f,60_000,3);assert.equal(f.reserve(at(60_000)).code,'rate_limited');fill(f,80_000,3);});
test('unverified owner never reserves',()=>{const f=createAbuseControlFixture();assert.equal(f.reserve(at(0,false)).code,'owner_unverified');fill(f,0);});
test('unverified fixture does not change trusted clock',()=>{const f=createAbuseControlFixture();f.reserve(at(100,false));assert.equal(f.reserve(at(0)).code,'reserved');});
test('backward clock fails closed even without exhausted quota',()=>{const f=createAbuseControlFixture();f.reserve(at(10));assert.equal(f.reserve(at(9)).code,'clock_regressed');assert.equal(f.reserve(at(10)).code,'reserved');});
test('clock regression does not refill exhausted quota',()=>{const f=createAbuseControlFixture();fill(f,100);assert.equal(f.reserve(at(0)).code,'clock_regressed');assert.equal(f.reserve(at(100)).code,'rate_limited');});
test('rate denied result has no authorization or publishing capability',()=>{const f=createAbuseControlFixture();fill(f,0);const r=f.reserve(at(0));assert.deepEqual(r,{code:'rate_limited',fixtureReservation:false,authorizationGranted:false,githubEnabled:false,publishingEnabled:false});});
const invalid = [
  ['null',null], ['undefined',undefined], ['array',[]], ['string','synthetic'],
  ['missing timestamp',{verifiedOwnerFixture:true}], ['missing owner',{nowMs:0}],
  ['string owner',at(0,'true')], ['numeric owner',at(0,1)],
  ['negative clock',at(-1)], ['fractional clock',at(1.5)], ['NaN clock',at(NaN)],
  ['infinite clock',at(Infinity)], ['unsafe integer clock',at(Number.MAX_SAFE_INTEGER+1)],
  ['string clock',at('0')], ['unknown field',{...at(0),secret:'synthetic-secret-value'}],
  ['symbol field',{...at(0),[Symbol('synthetic')]:true}],
  ['inherited fields',Object.create(at(0))],
  ['null prototype',Object.assign(Object.create(null),at(0))],
  ['getter',Object.defineProperty({nowMs:0},'verifiedOwnerFixture',{get(){throw new Error('synthetic-secret-value');},enumerable:true})],
  ['throwing proxy',new Proxy(at(0),{getPrototypeOf(){throw new Error('synthetic-secret-value');}})],
];
for(const [label,input] of invalid) test('rejects '+label+' and does not consume quota',()=>{
  const f=createAbuseControlFixture(), r=f.reserve(input);
  assert.equal(r.code,'invalid_fixture');assert.equal(r.fixtureReservation,false);
  assert.equal(r.authorizationGranted,false);assert.equal(r.publishingEnabled,false);
  assert.deepEqual(f.auditSnapshot(),[{schema:1,operation:'preview_fixture',code:'invalid_fixture',minute:null}]);
  fill(f,0);
});

test('audit output allows only fixed keys and enum values',()=>{
  const f=createAbuseControlFixture();
  f.reserve(at(61_999));f.reserve(at(2,false));f.reserve(at(1));
  assert.deepEqual(f.auditSnapshot(), [
    {schema:1,operation:'preview_fixture',code:'reserved',minute:1},
    {schema:1,operation:'preview_fixture',code:'owner_unverified',minute:null},
    {schema:1,operation:'preview_fixture',code:'clock_regressed',minute:null},
  ]);
});
test('audit redacts arbitrary identity, token, draft and exception details',()=>{
  const f=createAbuseControlFixture();
  f.reserve({...at(0),email:'owner@example.test',token:'private-token-placeholder',draft:'fictional confidential text'});
  f.reserve(new Proxy(at(0),{getPrototypeOf(){throw Error('synthetic-secret-value');}}));
  const log=JSON.stringify(f.auditSnapshot());
  for(const forbidden of ['owner@example.test','private-token-placeholder','fictional confidential text','synthetic-secret-value','email','token','draft'])assert.ok(!log.includes(forbidden));
});
test('audit ring retains at most 32 immutable entries and evicts oldest',()=>{
  const f=createAbuseControlFixture();f.reserve(at(0));for(let i=0;i<32;i++)f.reserve(null);
  const log=f.auditSnapshot();assert.equal(log.length,32);assert.ok(log.every(x=>x.code==='invalid_fixture'&&Object.isFrozen(x)));assert.ok(Object.isFrozen(log));
});
test('audit snapshots cannot mutate later state',()=>{
  const f=createAbuseControlFixture();f.reserve(at(0));const before=f.auditSnapshot();
  assert.throws(()=>before.push({}),TypeError);assert.throws(()=>{before[0].code='other';},TypeError);
  f.reserve(at(1));assert.equal(before.length,1);assert.equal(f.auditSnapshot().length,2);
});
test('rate denial audit contains rounded time and no precise timestamp',()=>{
  const f=createAbuseControlFixture();fill(f,123_456);f.reserve(at(123_457));
  assert.deepEqual(f.auditSnapshot().at(-1),{schema:1,operation:'preview_fixture',code:'rate_limited',minute:2});
});
test('separate fixture instances deliberately do not share quota',()=>{
  const a=createAbuseControlFixture(),b=createAbuseControlFixture();fill(a,0);assert.equal(a.reserve(at(0)).code,'rate_limited');assert.equal(b.reserve(at(0)).code,'reserved');
});
