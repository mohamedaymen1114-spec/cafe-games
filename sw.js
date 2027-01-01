var SHELL = 'domino-cafe-shell-v2015';   /* يتبع رقم البناء: كل نسخة كاش لوحدها */
/* pictures, sounds and fonts never change name, so they are cached once and kept
   across every version. only the shell (html/js) is versioned. */
var MEDIA = 'domino-cafe-media-v1';
var CACHE = SHELL;
var META = 'domino-cafe-meta-v2015';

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
  './assets/brand/logo-lockup.webp',
  './assets/brand/logo-emblem.webp',
  './assets/brand/web-icon-192.png',
  './assets/brand/web-icon-512.png',
  './fonts/cairo-arabic.woff2',
  './fonts/cairo-latin.woff2',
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
  './audio/music-cafe.mp3',
  './assets/music/table.mp3','./assets/music/cards.mp3'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(SHELL).then(function(c){
      /* the shell only: html, the scripts and the manifest. the 35 MB of pictures and
         sounds are fetched the first time a screen asks for them, so a new version
         costs a megabyte, not the whole game */
      /* always re-fetch the shell: this cache belongs to one build only, so a hit
         here can only be a stale copy from an older worker with the same name */
      return Promise.allSettled(CORE.map(function(u){
        return c.add(new Request(u, { cache: 'reload' })).catch(function(){ return null; });
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){
        if (k === SHELL || k === MEDIA || k === META) return false;
        /* old shells and the pre-split versioned caches go; the media cache stays */
        return k.indexOf('domino-cafe-shell') === 0 || k.indexOf('domino-cafe-v') === 0;
      }).map(function(k){ return caches.delete(k); }));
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
          caches.open(SHELL).then(function(c){ c.put(e.request, copy); });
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
      return caches.match(e.request, { cacheName: MEDIA }).then(function(media){
        if (media) return media;
        return fetch(e.request).then(function(res){
          if (res && res.status === 200 && res.type === 'basic'){
            var copy = res.clone();
            var path = url.pathname;
            var isMedia = /\.(png|jpe?g|webp|gif|svg|mp3|wav|ogg|m4a|woff2?|ttf|otf|mp4)$/i.test(path);
            caches.open(isMedia ? MEDIA : SHELL).then(function(c){ c.put(e.request, copy); });
          }
          return res;
        });
      });
    })
  );
});
