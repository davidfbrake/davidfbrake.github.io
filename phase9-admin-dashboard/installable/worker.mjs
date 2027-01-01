// UNDEPLOYED alternate installable candidate. Preserve the reviewed root-only Worker.
// Every request is gated by the existing Worker using the current managed Access context.
// No service worker, scripts, private data storage, credentials, writes or provider API.
import base from '../worker.mjs';
import { ICON_192, ICON_512 } from './icons.mjs';

const manifest = JSON.stringify({
  id: '/', name: 'Website admin', short_name: 'Website admin',
  start_url: '/', scope: '/', display: 'standalone',
  background_color: '#f5efe1', theme_color: '#641e36',
  prefer_related_applications: false,
  icons: [
    { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  ],
});
const iconBytes = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
const assets = new Map([
  ['/app.webmanifest', { type: 'application/manifest+json; charset=utf-8', body: manifest }],
  ['/app-icon-192.png', { type: 'image/png', body: iconBytes(ICON_192) }],
  ['/app-icon-512.png', { type: 'image/png', body: iconBytes(ICON_512) }],
]);
const links = [
  '<link rel="manifest" href="/app.webmanifest" crossorigin="use-credentials">',
  '<link rel="icon" type="image/png" sizes="192x192" href="/app-icon-192.png">',
  '<link rel="apple-touch-icon" href="/app-icon-192.png">',
  '<meta name="theme-color" content="#641e36">',
].join('\n');
function securedHeaders(gate) {
  if (gate.status !== 200 ||
      gate.headers.get('cache-control') !== 'no-store, private, max-age=0' ||
      !gate.headers.get('content-security-policy')?.includes("default-src 'none'")) return null;
  return new Headers(gate.headers);
}

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const asset = assets.get(url.pathname);
      const read = request.method === 'GET' || request.method === 'HEAD';
      // The original Worker retains its normal denial/404/405 behavior for every
      // unrecognized route, query, non-read method, host and missing/invalid identity.
      if (asset && read && !url.search) {
        // Only a static exact allowlisted path is mapped to the root for the auth
        // check. Preserve the original request's scheme, host and port; use the
        // actual invocation's managed Access context, never client-supplied headers.
        const gateURL = new URL(url);
        gateURL.pathname = '/';
        const gateRequest = new Request(gateURL, { method: request.method });
        const gate = await base.fetch(gateRequest, env, ctx);
        if (gate.status !== 200) return gate;
        const headers = securedHeaders(gate);
        if (!headers) return base.fetch(request, env, null);
        headers.set('Content-Type', asset.type);
        return new Response(request.method === 'HEAD' ? null : asset.body, {status: 200, headers});
      }
      const gate = await base.fetch(request, env, ctx);
      if (gate.status !== 200 || url.pathname !== '/' || !read) return gate;
      const headers = securedHeaders(gate);
      if (!headers) return base.fetch(request, env, null);
      // Exactly two same-origin resource directives on the authorized dashboard only.
      headers.set('Content-Security-Policy', headers.get('Content-Security-Policy') + "; manifest-src 'self'; img-src 'self'");
      if (request.method === 'HEAD') return new Response(null, {status: 200, headers});
      const html = await gate.text();
      if (html.split('</head>').length !== 2) return base.fetch(request, env, null);
      return new Response(html.replace('</head>', links + '\n</head>'), {status: 200, headers});
    } catch {
      return base.fetch(request, env, null);
    }
  }
};
