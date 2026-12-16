var CACHE = 'domino-cafe-v168';
var ASSETS = [
  './',
  './index.html',
  './art.js',
  './online.js',
  './game.js',
  './games/domino.js',
  './games/ludo-engine.js',
  './games/ludo.js',
  './games/xo.js',
  './games/memory.js',
  './privacy.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './avatars/a01.jpg',
  './avatars/a02.jpg',
  './avatars/a03.jpg',
  './avatars/a04.jpg',
  './avatars/a05.jpg',
  './avatars/a06.jpg',
  './avatars/a07.jpg',
  './avatars/a08.jpg',
  './avatars/a09.jpg',
  './avatars/a10.jpg',
  './avatars/a11.jpg',
  './avatars/a12.jpg',
  './avatars/a13.jpg',
  './avatars/a14.jpg',
  './avatars/a15.jpg',
  './avatars/a16.jpg',
  './assets/trophy.webp',
  './assets/shop-counter.webp',
  './assets/member-card.webp',
  './assets/bg-a.jpg',
  './assets/bg-b.jpg',
  './assets/bg-c.jpg',
  './assets/card-xo.jpg',
  './assets/card-ludo.jpg',
  './assets/card-domino.jpg',
  './audio/tap.wav',
  './audio/pick.wav',
  './audio/place.wav',
  './audio/deal.wav',
  './audio/flip.wav',
  './audio/coin.wav',
  './audio/win.wav',
  './audio/lose.wav',
  './audio/invalid.wav',
  './audio/back.wav',
  './audio/close.wav',
  './audio/dice.wav',
  './audio/dice2.wav',
  './audio/dice3.wav'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS.map(function(u){ return new Request(u, { cache: 'reload' }); })); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;

  /* navigations go to the network first so a new build is picked up as soon
     as the phone is online; the cache is only the offline fallback */
  if (e.request.mode === 'navigate'){
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(function(res){
        if (res && res.status === 200){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return caches.match(e.request).then(function(hit){ return hit || caches.match('./index.html'); }); })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function(hit){
      if (hit) return hit;
      return fetch(e.request).then(function(res){
        if (res && res.status === 200 && res.type === 'basic'){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return caches.match('./index.html'); });
    })
  );
});
