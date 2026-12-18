// build gate: every symbol any machine can land must have an Arabic name
import fs from 'node:fs';
const s=fs.readFileSync(new URL('./games/slots.js', import.meta.url),'utf8');
const ar=Object.fromEntries([...s.match(/var AR = \{([\s\S]*?)\};/)[1].matchAll(/(\w+):'([^']*)'/g)].map(m=>[m[1],m[2]]));
const syms=new Set();
for(const mm of s.matchAll(/syms:\[([^\]]*)\]/g)) for(const x of mm[1].matchAll(/'([^']+)'/g)) syms.add(x[1]);
const missing=[...syms].filter(x=>!ar[x]);
if (missing.length){ console.error('MISSING ARABIC NAMES:', missing.join(', ')); process.exit(1); }
if (s.includes("|| 'رمز'")){ console.error("arName still falls back to the word رمز"); process.exit(1); }
console.log('names ok:', syms.size, 'symbols');
