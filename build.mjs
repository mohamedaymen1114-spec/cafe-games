// Builds a single self-contained HTML file from the app sources.
// Usage: node build.mjs
import fs from 'node:fs';

const read = p => fs.readFileSync(p, 'utf8');
let html = read('index.html');
const art = read('art.js');
const backend = read('backend.js');
const shell = read('game.js');
const domino = read('games/domino.js');
const ludoEngine = read('games/ludo-engine.js');
const ludo = read('games/ludo.js');

// inline every local script tag
html = html.replace(/<script src="([^"]+)"><\/script>/g, function(m, src){
  return '<script>\n' + read(src.split('?')[0]) + '\n</script>';
});
// drop the service worker block (a local file cannot register one)
html = html.replace(/<script>\s*if \('serviceWorker' in navigator\)[\s\S]*?<\/script>/, '');
// drop the manifest link (no separate manifest file in a single file build)
html = html.replace(/\s*<link rel="manifest"[^>]*>/, '');

fs.writeFileSync('/downloads/domino-cafe-standalone.html', html);
console.log('standalone bytes', html.length);

// ---- offline precache manifest -------------------------------------------
// every file the app can show, taken from the tree rather than from one
// session's traffic, so a machine the player never opened is still there offline
(function(){
  const skip = /(^|\/)(\.git|node_modules|tools)(\/|$)|\.mjs$|\.zip$|\.apk$|asset-manifest\.json$/;
  const keep = /\.(html|js|css|json|webmanifest|woff2?|png|jpe?g|webp|svg|mp3|wav|ico)$/;
  const out = [];
  (function walk(dir, prefix){
    for (const e of fs.readdirSync(dir, { withFileTypes: true })){
      const rel = prefix ? prefix + '/' + e.name : e.name;
      if (skip.test(rel)) continue;
      const full = dir + '/' + e.name;
      if (e.isDirectory()) walk(full, rel);
      else if (keep.test(e.name)) out.push('./' + rel);
    }
  })(process.cwd(), '');
  out.push('./');
  fs.writeFileSync('asset-manifest.json', JSON.stringify(out.sort(), null, 0));
  console.log('precache manifest', out.length, 'files');
})();
