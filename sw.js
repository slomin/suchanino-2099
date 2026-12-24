// Serves the game from what the page has put aside on the phone (src/app.js), so that it starts without the network too.
// It decides nothing by itself: what is not on the shelf comes from the network, and so does whatever is asked for afresh.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event, page = request.mode === 'navigate', afresh = ['no-cache', 'reload', 'no-store'].includes(request.cache);
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin || (afresh && !page)) return;
  event.respondWith((async () => {
    const shelf = await caches.open('suchanino'), kept = () => shelf.match(page ? './index.html' : request, { ignoreVary: true });
    if (page && afresh) return fetch(request).catch(async () => (await kept()) ?? Response.error());
    return (await kept()) ?? fetch(request);
  })());
});
