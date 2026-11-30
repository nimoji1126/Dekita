// オフラインでもアプリを開けるようにする仕組み（Service Worker）
// アプリを更新したら下の数字を上げると、スマホ側も新しい版に入れ替わります
const CACHE = 'dekita-v19';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-512.png'];

// 初回：アプリのファイルをスマホに保存しておく
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

// 古い版の保存データを片付ける
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// 開くとき：まずネットから最新版を取りにいき、つながらなければ保存しておいた版を使う
// （ブラウザの一時保存に古い版が残っていても、必ずサーバーに新しい版がないか確かめる）
// Googleのログインやカレンダーの通信には手を出さない
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;
  const fresh = e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(
    fetch(fresh)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(m => m || caches.match('./index.html')))
  );
});
