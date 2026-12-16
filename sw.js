var CACHE = 'domino-cafe-v187';
var META = 'domino-cafe-meta-v172';

/* what a cold open truly needs: the shell, the fonts, the lobby pictures.
   everything else is cached the first time a screen asks for it. */
var CORE = [
  './',
  './index.html',
  './backend.js',
  './art.js',
  './online.js',
  './game.js',
  './games/domino.js',
  './games/ludo-engine.js',
  './games/ludo.js',
  './games/xo.js',
  './games/memory.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/tajawal-700.woff2',
  './fonts/tajawal-800.woff2',
  './fonts/plex-400.woff2',
  './fonts/plex-600.woff2',
  './fonts/plex-700.woff2',
  './assets/art/bg_cafe.jpg',
  './assets/card-xo.jpg',
  './assets/card-ludo.jpg',
  './assets/card-domino.jpg'
];

/* warmed after the app is usable, never before the first tap */
var WARM = [
  './audio/tap.wav','./audio/pick.wav','./audio/place.wav','./audio/deal.wav',
  './audio/flip.wav','./audio/coin.wav','./audio/win.wav','./audio/lose.wav',
  './audio/invalid.wav','./audio/back.wav','./audio/close.wav',
  './audio/dice.wav','./audio/dice2.wav','./audio/dice3.wav',
  './audio/music-cafe.mp3'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE)
      .then(function(c){ return c.addAll(CORE.map(function(u){ return new Request(u, { cache: 'reload' }); })); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
      .then(function(){
        /* background warm of the sound files, off the critical path */
        return caches.open(CACHE).then(function(c){
          return Promise.allSettled(WARM.map(function(u){
            return c.match(u).then(function(hit){ if (hit) return null;
              return fetch(new Request(u, { cache: 'reload' })).then(function(res){ if (res && res.ok) return c.put(u, res); }); });
          }));
        });
      })
  );
});

self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  var sameOrigin = url.origin === self.location.origin;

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

  if (!sameOrigin) return; /* supabase and other origins go straight to the network */

  e.respondWith(
    caches.match(e.request).then(function(hit){
      if (hit) return hit;
      return fetch(e.request).then(function(res){
        if (res && res.status === 200 && res.type === 'basic'){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        }
        return res;
      });
    })
  );
});
