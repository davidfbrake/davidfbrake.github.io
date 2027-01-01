import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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

// Additional offline checks: simulated requests only; no real session tokens,
// Cloudflare requests, storage, credentials or GitHub API calls.
const crossSiteHeaders = {
  Origin: 'https://untrusted.example.test',
  'Sec-Fetch-Site': 'cross-site',
  'Content-Type': 'application/json',
};
for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
  test(`cross-site authenticated ${method} is read-only rejected`, async () => {
    const req = new Request(url, { method, headers: crossSiteHeaders, body: '{"action":"publish"}' });
    const res = await worker.fetch(req, env, identity());
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('allow'), 'GET, HEAD');
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    assert.equal(await res.text(), 'Method not allowed.');
  });
}
test('cross-origin preflight does not allow writes', async () => {
  const res = await run(identity(), { method: 'OPTIONS', headers: {
    Origin: crossSiteHeaders.Origin, 'Access-Control-Request-Method': 'POST',
  } });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  assert.equal(res.headers.get('access-control-allow-methods'), null);
});
test('forged cookie, identity headers and query cannot establish identity', async () => {
  const res = await run({}, { url: url + '?identity=owner%40example.test', headers: {
    Cookie: 'CF_Authorization=synthetic-invalid-token',
    'CF-Access-Authenticated-User-Email': env.OWNER_EMAIL,
    'Cf-Access-Jwt-Assertion': 'synthetic-invalid-token',
  } });
  assert.equal(res.status, 403);
  assert.equal(await res.text(), 'Access denied.');
});
test('non-owner context cannot be overridden by owner headers', async () => {
  const res = await run(identity('other@example.test'), { headers: {
    'CF-Access-Authenticated-User-Email': env.OWNER_EMAIL,
  } });
  assert.equal(res.status, 403);
  assert.equal(await res.text(), 'Access denied.');
});
test('root and denial responses carry complete probe security headers', async () => {
  for (const res of [await run(), await run({}), await run(identity(), { url: url + 'no-such-route' })]) {
    assert.equal(res.headers.get('cache-control'), 'no-store, private, max-age=0');
    assert.equal(res.headers.get('strict-transport-security'), 'max-age=31536000');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
    assert.equal(res.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.match(res.headers.get('content-security-policy'), /^default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; style-src 'sha256-[A-Za-z0-9+/=]+'$/);
  }
});
test('probe HTML is static and has no script, resource, form or storage integration', async () => {
  const res = await run();
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.doesNotMatch(html, /<(script|iframe|form|object|embed|link|img|video|audio)\b/i);
  assert.doesNotMatch(html, /localStorage|sessionStorage|serviceWorker|indexedDB|api\.github\.com/i);
  assert.match(html, /publishing, GitHub integration, private drafts and Agent Lee are disabled/i);
});

test('inline stylesheet is permitted by its exact CSP hash only', async () => {
  const response = await run();
  const html = await response.text();
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const hash = createHash('sha256').update(css).digest('base64');
  assert.ok(response.headers.get('content-security-policy').includes("style-src 'sha256-" + hash + "'"));
  assert.doesNotMatch(response.headers.get('content-security-policy'), /unsafe-inline|unsafe-eval/);
  assert.doesNotMatch(css, /@import|url\s*\(/i);
});
test('static navigation is limited to logout and approved public destinations', async () => {
  const html = await (await run()).text();
  const links = [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.ok(links.includes('/cdn-cgi/access/logout'));
  assert.ok(links.includes('#main'));
  for (const href of links) {
    assert.ok(href === '#main' || href === '/cdn-cgi/access/logout' ||
      href.startsWith('https://davidbrake.me/') ||
      href === 'https://github.com/davidfbrake/davidfbrake.github.io/blob/main/docs/ADMIN_SECURITY.md');
  }
  assert.doesNotMatch(html, /<input|<textarea|<select|<form|onclick=|contenteditable=/i);
});
test('all unauthorized responses omit dashboard navigation and styles', async () => {
  for (const response of [await run({}), await run(identity('other@example.test')),
    await run(identity(), { method: 'POST' }), await run(identity(), { url: url + '?bad=1' })]) {
    assert.doesNotMatch(await response.text(), /<style>|Website pages|Administrative capabilities|Owner authorization passed/);
  }
});
