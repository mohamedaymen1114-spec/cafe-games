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
