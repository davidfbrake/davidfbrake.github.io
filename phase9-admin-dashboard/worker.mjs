// Phase 9: UNDEPLOYED read-only dashboard candidate. No storage, credentials, GitHub calls,
// analytics, scripts, cookies, cache API, service worker, or write functionality.
const SECURITY_HEADERS = Object.freeze({
  'Cache-Control': 'no-store, private, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; style-src 'sha256-BJqxDLrQU8TpImvrnSdBaS/rU5/kkQ6qkV2lvJ6RmT4='",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
});

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<title>Website administration | David F. Brake</title>
<style>:root {
  color-scheme: light dark;
  --bg: #f5efe1; --surface: #fffcf5; --ink: #292322; --muted: #645650;
  --maroon: #641e36; --on-maroon: #fffaf0; --line: #d6c5ad; --gold: #c69b51;
  --link: #641e36; --good: #255e3c; --notice: #edf5e9; --focus: #0657a3;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 100%; line-height: 1.6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #201b1d; --surface: #2d2729; --ink: #fff4e2; --muted: #dfd0c0;
    --maroon: #4b172a; --on-maroon: #fff4e2; --line: #65565b; --gold: #e8c078;
    --link: #f6cc89; --good: #b0e5b8; --notice: #253a2d; --focus: #96d3ff;
  }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); }
a { color: var(--link); text-underline-offset: .2em; text-decoration-thickness: .1em; }
a:focus-visible, main:focus-visible { outline: 3px solid var(--focus); outline-offset: 4px; }
.skip { position: absolute; top: .75rem; left: .75rem; padding: .7rem 1rem; background: var(--surface); transform: translateY(-180%); z-index: 2; }
.skip:focus { transform: none; }
.top { background: var(--maroon); color: var(--on-maroon); border-bottom: 4px solid var(--gold); }
.top-inner { max-width: 75rem; margin: auto; padding: 1rem clamp(1rem, 4vw, 2.5rem); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .6rem 1rem; }
.site { font-size: 1.3rem; font-weight: 750; letter-spacing: .01em; }
.subtitle { margin: 0; font-size: 1rem; }
.signout { color: var(--on-maroon); display: inline-flex; align-items: center; min-height: 44px; padding: .45rem .9rem; border: 1px solid var(--gold); border-radius: .5rem; font-weight: 650; }
.top a:focus-visible { outline-color: var(--on-maroon); }
main { max-width: 75rem; margin: auto; padding: clamp(1rem,4vw,2.5rem); }
h1, h2, p, ul, dl { overflow-wrap: anywhere; }
h1 { font-size: clamp(2rem,4vw,2.7rem); margin: 0; line-height: 1.2; font-weight: 760; letter-spacing: -.035em; }
h2 { font-size: 1.3rem; line-height: 1.35; margin: 0; }
p { margin: .65rem 0 0; }
.intro { display: flex; gap: 1rem; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; margin-bottom: 1.4rem; }
.lede, .panel-heading p { color: var(--muted); }
.button { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; background: var(--maroon); color: var(--on-maroon); padding: .65rem 1.1rem; border-radius: .5rem; font-weight: 650; text-decoration: none; }
.button:hover, .signout:hover { text-decoration: underline; }
.notice { padding: 1.15rem 1.3rem; background: var(--notice); border: 1px solid var(--line); border-radius: .8rem; margin-bottom: 1.25rem; }
.notice-title { display: flex; align-items: center; gap: .65rem; color: var(--good); }
.signal { display: inline-block; width: .7rem; height: .7rem; flex: 0 0 auto; border-radius: 50%; background: currentColor; }
.grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0,1fr); gap: 1.25rem; align-items: start; }
.side { display: grid; gap: 1.25rem; min-width: 0; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: .8rem; padding: 1.25rem; min-width: 0; }
.panel-heading { margin-bottom: 1rem; }
.links { list-style: none; padding: 0; margin: 0; }
.links li + li { border-top: 1px solid var(--line); }
.links a { display: flex; align-items: center; justify-content: space-between; gap: .6rem; min-height: 3rem; padding: .6rem .2rem; font-weight: 620; text-decoration: underline; }
.capabilities { margin: 0; }
.capabilities div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .1rem .75rem; padding: .7rem 0; border-bottom: 1px solid var(--line); }
.capabilities div:last-child { border-bottom: 0; }
dt { font-weight: 650; }
dd { color: var(--muted); margin: 0; }
dd.ready { color: var(--good); font-weight: 600; }
.text-link { display: inline-flex; align-items: center; flex-wrap: wrap; gap: .25rem; min-height: 44px; margin-top: .6rem; }
footer { max-width: 75rem; margin: auto; color: var(--muted); padding: 0 clamp(1rem,4vw,2.5rem) 1.5rem; font-size: .95rem; }
@media (max-width: 48rem) { .grid { grid-template-columns: minmax(0,1fr); } }
@media (max-width: 24rem) { .panel, .notice { padding: 1rem; } }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<header class="top">
  <div class="top-inner">
    <div><span class="site">davidbrake.me</span><p class="subtitle">Private website administration</p></div>
    <a class="signout" href="/cdn-cgi/access/logout">Sign out</a>
  </div>
</header>
<main id="main" tabindex="-1">
  <div class="intro">
    <div><h1>Dashboard</h1><p class="lede">Review and manage the next steps for your professional portfolio.</p></div>
    <a class="button" href="https://davidbrake.me/" rel="noreferrer">View public website <span aria-hidden="true">↗</span></a>
  </div>
  <section class="notice" aria-labelledby="session">
    <div class="notice-title"><span class="signal" aria-hidden="true"></span><h2 id="session">Owner authorization passed</h2></div>
    <p>This dashboard is read-only. Editing, publishing, GitHub integration, private drafts and Agent Lee are disabled. Analytics is not connected.</p>
  </section>
  <div class="grid">
    <section class="panel" aria-labelledby="pages">
      <div class="panel-heading"><h2 id="pages">Website pages</h2><p>Open the public pages for review. No edits are made here.</p></div>
      <ul class="links">
        <li><a href="https://davidbrake.me/" rel="noreferrer">Homepage <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/about.html" rel="noreferrer">Professional journey <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/research.html" rel="noreferrer">Research library <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/methodology.html" rel="noreferrer">CAFÉ methodology <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/publications.html" rel="noreferrer">Publications <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/accessibility.html" rel="noreferrer">Accessibility <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/card/index.html" rel="noreferrer">Digital business card <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/development.html" rel="noreferrer">Development case study <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/integrity.html" rel="noreferrer">Research integrity <span aria-hidden="true">↗</span></a></li>
        <li><a href="https://davidbrake.me/learning-resources.html" rel="noreferrer">Learning resources <span aria-hidden="true">↗</span></a></li>
      </ul>
    </section>
    <div class="side">
      <section class="panel" aria-labelledby="workflows">
        <div class="panel-heading"><h2 id="workflows">Administrative capabilities</h2><p>Available features expand only after security review.</p></div>
        <dl class="capabilities">
          <div><dt>Content review</dt><dd class="ready">Public pages only</dd></div>
          <div><dt>Draft editing and preview</dt><dd>Not enabled</dd></div>
          <div><dt>Pull request publishing</dt><dd>Locked</dd></div>
          <div><dt>Analytics overview</dt><dd>Not connected</dd></div>
          <div><dt>Agent Lee</dt><dd>Disabled</dd></div>
        </dl>
      </section>
      <section class="panel" aria-labelledby="security">
        <div class="panel-heading"><h2 id="security">Security and privacy</h2></div>
        <p>Owner access is verified by the server on each request. This interface does not store credentials or draft content and provides no offline mode.</p>
        <p>Full publishing authorization requires the outstanding live security checks to be completed.</p>
        <a class="text-link" href="https://github.com/davidfbrake/davidfbrake.github.io/blob/main/docs/ADMIN_SECURITY.md" rel="noreferrer">Read the project's security requirements <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  </div>
</main>
<footer>Private administrative interface · Read-only</footer>
</body>
</html>
`;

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
