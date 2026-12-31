/* Opt-in snapshot only. Never cache analytics, research pages or arbitrary requests. */
const CACHE = 'dfb-offline-v1';
const SNAPSHOT = '/offline.html';
let queue = Promise.resolve();
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !['status','enable','disable'].includes(event.data?.action)) return;
  const action = event.data.action;
  queue = queue.catch(()=>{}).then(async () => {
    try {
      if (action === 'enable') {
        const response = await fetch(SNAPSHOT, {cache:'no-store',credentials:'omit'});
        if (!response.ok || response.redirected) throw Error('Snapshot unavailable');
        const cache = await caches.open(CACHE);
        await cache.put(SNAPSHOT,response);
      }
      if (action === 'disable') await caches.delete(CACHE);
      const enabled = !!(await caches.match(SNAPSHOT,{cacheName:CACHE}));
      port.postMessage({ok:true,enabled});
    } catch (_) { port.postMessage({ok:false}); }
  });
  event.waitUntil(queue);
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' || new URL(request.url).origin !== self.location.origin) return;
  if (['/manage.html','/manage','/admin','/admin/'].includes(new URL(request.url).pathname) || new URL(request.url).pathname.startsWith('/admin/')) {
    event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>new Response('Management requires an internet connection.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
    return;
  }
  event.respondWith(fetch(request).catch(async () => {
    const snapshot = await caches.match(SNAPSHOT,{cacheName:CACHE});
    return snapshot || new Response('You are offline. Offline access is disabled or unavailable. Reconnect to view the portfolio.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
