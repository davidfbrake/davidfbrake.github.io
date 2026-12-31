// Phase 9: read-only authentication probe. No storage, credentials, GitHub calls,
// analytics, scripts, cookies, cache API, service worker, or write functionality.
const SECURITY_HEADERS = Object.freeze({
  'Cache-Control': 'no-store, private, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
});

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Private administration | Authentication probe</title></head><body><main><h1>Private administration</h1><p>Owner authorization passed.</p><p>This is a read-only security test. Publishing, GitHub integration, private drafts and Agent Lee are disabled.</p><p>No administrator information is displayed.</p></main></body></html>`;

function reply(request, status, body, extra = {}) {
  return new Response(request.method === 'HEAD' ? null : body, {
    status, headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8', ...extra }
  });
}
function normalizedEmail(value) {
  if (typeof value !== 'string' || !/^[^\s@*]+@[^\s@*]+\.[^\s@*]+$/.test(value)) return null;
  return value.toLowerCase();
}
function configured(env) {
  return typeof env?.ADMIN_HOSTNAME === 'string' && /^[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(env.ADMIN_HOSTNAME) &&
    typeof env.ACCESS_AUD === 'string' && /^[a-fA-F0-9]{64}$/.test(env.ACCESS_AUD) &&
    normalizedEmail(env.OWNER_EMAIL) !== null;
}
function deny(request) { return reply(request, 403, 'Access denied.'); }

export default {
  async fetch(request, env, ctx) {
    try {
      if (!configured(env)) return deny(request);
      const url = new URL(request.url);
      if (url.protocol !== 'https:' || url.hostname !== env.ADMIN_HOSTNAME || url.port || url.username || url.password) return deny(request);
      // Access authenticates the invocation. Never trust a client-supplied JWT,
      // email header, query parameter, cookie value, or non-Access identity.
      const access = ctx?.access;
      if (!access || access.aud !== env.ACCESS_AUD || typeof access.getIdentity !== 'function') return deny(request);
      const identity = await access.getIdentity();
      const email = normalizedEmail(identity?.email);
      if (!email || email !== normalizedEmail(env.OWNER_EMAIL)) return deny(request);
      if (request.method !== 'GET' && request.method !== 'HEAD') return reply(request, 405, 'Method not allowed.', { Allow: 'GET, HEAD' });
      if (url.pathname !== '/' || url.search) return reply(request, 404, 'Not found.');
      return reply(request, 200, PAGE, { 'Content-Type': 'text/html; charset=utf-8' });
    } catch {
      // Never reveal exception details, identity, headers, tokens or configuration.
      return deny(request);
    }
  }
};
