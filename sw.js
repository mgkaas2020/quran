const CACHE = 'wird-v8';
const SHELL = ['./', './index.html', './styles.css', './fonts.css', './app.js', './share4.js', './share5.js', './share6.js', './share7.js', './pages11.js', './pages12.js', './surahs.js', './manifest.webmanifest', './icon.svg'];

function inject(html) {
  let out = html;
  if (out.indexOf('share4.js') === -1) out = out.replace('</body>', '<script src="./share4.js"></script></body>');
  if (out.indexOf('share5.js') === -1) out = out.replace('</body>', '<script src="./share5.js"></script></body>');
  if (out.indexOf('share6.js') === -1) out = out.replace('</body>', '<script src="./share6.js"></script></body>');
  if (out.indexOf('share7.js') === -1) out = out.replace('</body>', '<script src="./share7.js"></script></body>');
  if (out.indexOf('pages11.js') === -1) out = out.replace('</body>', '<script src="./pages11.js"></script></body>');
  if (out.indexOf('pages12.js') === -1) out = out.replace('</body>', '<script src="./pages12.js"></script></body>');
  return out;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'api.alquran.cloud') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || new Response('{}', { status: 504, headers: { 'content-type': 'application/json' } });
    })());
    return;
  }

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const fresh = await fetch(req);
        const html = inject(await fresh.text());
        const res = new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
        c.put('./index.html', res.clone());
        return res;
      } catch (err) {
        const hit = (await c.match('./index.html')) || (await c.match('./'));
        if (!hit) return Response.error();
        const html = inject(await hit.text());
        return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) { fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); }).catch(() => {}); return hit; }
      try { const fresh = await fetch(req); if (fresh && fresh.ok) c.put(req, fresh.clone()); return fresh; }
      catch (err) { return new Response('', { status: 504 }); }
    })());
  }
});
