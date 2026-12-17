const CACHE = 'trip-split-v6';
const FILES = ['./', './index.html', './manifest.json', './firebase-config.js', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// 只快取本站檔案和 Firebase SDK；Firestore 的即時連線不經過快取
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin && u.hostname !== 'www.gstatic.com') return;
  // 本站檔案一律向伺服器確認最新版（不吃瀏覽器 HTTP 快取），改版後重開 app 就會更新
  const req = u.origin === location.origin ? fetch(e.request.url, {cache: 'no-cache'}) : fetch(e.request);
  e.respondWith(req.then(r => { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
