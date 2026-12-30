// 한 번 열어 본 화면은 인터넷이 끊겨도 열린다. 화면과 공고는 늘 새것을 먼저, 큰 지도·실거래 파일은 저장본을 먼저 쓰고 뒤에서 새로 받는다.
const BOX = 'eonje-1', BIG = /\/(real|mapdata|base\w+)\.js$/;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(['./', 'app.js', 'engine.js', 'data.js', 'art.js', 'map.js', 'sub.js', 'site.js', 'notices.json', 'icon-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const fresh = () => fetch(r, BIG.test(u.pathname) ? {} : { cache: 'no-cache' }).then(x => { if (x.ok) { const y = x.clone(); caches.open(BOX).then(c => c.put(r, y)); } return x; });
  const kept = () => caches.match(r, { ignoreSearch: true }).then(x => x || (r.mode === 'navigate' ? caches.match('./') : undefined));
  if (BIG.test(u.pathname)) return e.respondWith(kept().then(x => { const f = fresh(); if (x) { f.catch(() => {}); return x; } return f; }));
  e.respondWith(new Promise((ok, no) => { let done = 0; const slow = setTimeout(() => kept().then(x => { if (x && !done) { done = 1; ok(x); } }), 4000); fresh().then(x => { clearTimeout(slow); if (!done) { done = 1; ok(x); } }).catch(err => { clearTimeout(slow); kept().then(x => { if (!done) { done = 1; x ? ok(x) : no(err); } }); }); }));
});
