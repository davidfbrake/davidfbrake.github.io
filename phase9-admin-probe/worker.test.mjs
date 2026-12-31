import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';

const env = { ADMIN_HOSTNAME: 'admin-test.example.workers.dev', ACCESS_AUD: 'a'.repeat(64), OWNER_EMAIL: 'owner@example.test' };
const url = `https://${env.ADMIN_HOSTNAME}/`;
const identity = (email = env.OWNER_EMAIL, aud = env.ACCESS_AUD) => ({ access: { aud, getIdentity: async () => ({ email }) } });
async function run(ctx = identity(), opt = {}) {
  return worker.fetch(new Request(opt.url ?? url, { method: opt.method ?? 'GET', headers: opt.headers }), opt.env ?? env, ctx);
}
const cases = [
  ['owner authenticated', identity(), {}, 200],
  ['case-insensitive exact email', identity('OWNER@example.test'), {}, 200],
  ['missing authenticated context', {}, {}, 403],
  ['different owner', identity('other@example.test'), {}, 403],
  ['email suffix spoof', identity('owner@example.test.evil.test'), {}, 403],
  ['wrong audience', identity(env.OWNER_EMAIL, 'b'.repeat(64)), {}, 403],
  ['missing audience', { access: { getIdentity: async () => ({ email: env.OWNER_EMAIL }) } }, {}, 403],
  ['spoofed identity headers', {}, { headers: { 'CF-Access-Authenticated-User-Email': env.OWNER_EMAIL, 'Cf-Access-Jwt-Assertion': 'fake' } }, 403],
  ['missing owner config', identity(), { env: { ...env, OWNER_EMAIL: '' } }, 403],
  ['missing audience config', identity(), { env: { ...env, ACCESS_AUD: '' } }, 403],
  ['wildcard config rejected', identity(), { env: { ...env, OWNER_EMAIL: '*@example.test' } }, 403],
  ['missing identity', { access: { aud: env.ACCESS_AUD, getIdentity: async () => null } }, {}, 403],
  ['identity lookup fails closed', { access: { aud: env.ACCESS_AUD, getIdentity: async () => { throw new Error('secret'); } } }, {}, 403],
  ['preview hostname rejected', identity(), { url: 'https://preview-admin-test.example.workers.dev/' }, 403],
  ['unrelated hostname rejected', identity(), { url: 'https://public.example.test/' }, 403],
  ['non-HTTPS rejected', identity(), { url: url.replace('https:', 'http:') }, 403],
  ['owner cannot POST', identity(), { method: 'POST' }, 405],
  ['owner cannot PUT', identity(), { method: 'PUT' }, 405],
  ['owner cannot DELETE', identity(), { method: 'DELETE' }, 405],
  ['owner cannot PATCH', identity(), { method: 'PATCH' }, 405],
  ['anonymous cannot POST', {}, { method: 'POST' }, 403],
  ['no arbitrary path', identity(), { url: url + 'api/publish' }, 404],
  ['query rejected rather than reflected', identity(), { url: url + '?x=%3Cscript%3E' }, 404],
  ['HEAD authorized', identity(), { method: 'HEAD' }, 200],
];
for (const [name, ctx, options, expected] of cases) {
  test(name, async () => {
    const res = await run(ctx, options);
    assert.equal(res.status, expected);
    assert.match(res.headers.get('cache-control'), /no-store/);
    assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.headers.get('set-cookie'), null);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const body = await res.text();
    assert.ok(!body.includes(env.OWNER_EMAIL) && !body.includes(env.ACCESS_AUD) && !body.includes('<script>') && !body.includes('secret'));
    if (options.method === 'HEAD') assert.equal(body, '');
    else if (expected === 200) assert.match(body, /Owner authorization passed/);
    else assert.doesNotMatch(body, /Owner authorization passed/);
  });
}
